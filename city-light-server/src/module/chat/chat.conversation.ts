import config from "../../config";
import { prisma } from "../../lib/prisma";
import { detectLocations } from "../assistant/assistant.filters";
import type {
  AssistantAnswer,
  AssistantCurrentProject,
  AssistantLocation,
} from "../assistant/assistant.interface";
import { type AssistantService, assistantService } from "../assistant/assistant.service";
import {
  type ChatMemory,
  type ChatState,
  emptyMemory,
  HISTORY_LIMIT,
  memoryFilters,
  mergeMemory,
  readState,
  STORED_CONTENT_CHARS,
} from "./chat.memory";
import {
  action,
  type Candidate,
  comparisonText,
  MAX_CARDS,
  nextQuestion,
  questionText,
  rankProperties,
  toCard,
} from "./chat.recommend";
import { findCurrentProject } from "./chat.project";
import { type ChatLanguage, detectLanguage, noMatchReply } from "./chat.prompt";
import { redactContacts } from "./chat.redact";
import {
  contactReply,
  describeFilters,
  factReply,
  greetingReply,
  listReply,
  resetReply,
  thanksReply,
} from "./chat.replies";
import { type ChatInput, type ChatReply, type ChatService, chatService } from "./chat.service";
import {
  detectHandover,
  detectIntent,
  type Understanding,
  understand,
  unexplainedWords,
} from "./chat.understanding";

/** Earlier turns shown to the model. */
const PROMPT_HISTORY = 4;
const PROMPT_HISTORY_CHARS = 300;
const TITLE_TTL_MS = 60_000;
const MAX_CANDIDATES = 200;

export type ProjectTitle = { slug: string; title: string };

export type ConversationDeps = {
  model: ChatService;
  assistant: Pick<AssistantService, "ask" | "locations" | "company">;
  projectTitles: () => Promise<ProjectTitle[]>;
  findProject: (slug: string) => Promise<AssistantCurrentProject | null>;
  /** Published listings to rank, narrowed to one type when known. */
  candidates: (type?: ChatMemory["type"]) => Promise<Candidate[]>;
  phone: string;
};

/** Rebuilds preferences from the browser's own turns when there is no session. */
const replay = (history: ChatInput["history"] = [], locations: AssistantLocation[]) =>
  history
    .filter((turn) => turn.role === "user")
    .reduce((memory, turn) => {
      const understanding = understand(turn.content);
      const slugs = detectLocations(understanding.text, locations).map((item) => item.slug);

      return mergeMemory(memory, understanding, slugs);
    }, emptyMemory());

/** Questions about how things work, answered from the knowledge base. */
const POLICY = /(?<![\p{L}])(?:book|booking|payment|pay|installment|emi|kisti|loan|refund|cancel|policy|process|document|documents|hours|visit|কিস্তি|বুকিং|পেমেন্ট|লোন)(?![\p{L}])/u;

/** Projects named in the question: every distinctive word of the title. */
const namedProjects = (understanding: Understanding, titles: ProjectTitle[]) => {
  const words = new Set(understanding.words);

  return titles.filter(({ title }) => {
    const distinctive = title
      .toLowerCase()
      .split(/[^\p{L}\p{N}]+/u)
      .filter((word) => word.length > 2)
      .slice(0, 2);

    return distinctive.length === 2 && distinctive.every((word) => words.has(word));
  });
};

const ORDINALS = ["first", "second", "third"];

export const createConversationService = (deps: ConversationDeps): ChatService => {
  /** Ranks published listings against everything the visitor has said. */
  const recommend = async (
    memory: ChatMemory,
    locations: AssistantLocation[],
    language: ChatLanguage,
    reply: (text: string, extra?: Partial<ChatReply>) => ChatReply,
  ): Promise<ChatReply> => {
    const bn = language === "bn";
    const ranked = rankProperties(await deps.candidates(memory.type), memory, language);
    const names = new Map(locations.map((place) => [place.slug, place.name]));
    const filters = describeFilters(memory, language, names);
    const shown = ranked.slice(0, MAX_CARDS);
    const exact = ranked.filter((entry) => entry.exact).length;

    memory.projects = shown.map((entry) => entry.item.slug);
    memory.focus = shown.length === 1 ? memory.projects[0] : undefined;

    if (shown.length === 0) {
      const company = await deps.assistant.company();
      const relax = filters
        ? bn
          ? " এলাকা বা বাজেট পরিবর্তন করে দেখবেন?"
          : " Would you like to change the area or budget?"
        : "";

      return reply(
        `${noMatchReply(language, company?.phones[0] ?? deps.phone)}${filters}${relax}`,
        { fallback: true, actions: [action("consult", language)] },
      );
    }

    // Without any requirement, "exact" and "partial" would mean nothing.
    const labelled = filters !== "";
    let summary: string;
    if (!labelled) {
      summary = bn
        ? `আমাদের ${ranked.length}টি প্রজেক্ট থেকে ${shown.length}টি দেখাচ্ছি।`
        : `Showing ${shown.length} of ${ranked.length} ${ranked.length === 1 ? "project" : "projects"}.`;
    } else if (exact === 0) {
      summary = bn
        ? `পুরোপুরি মিলছে এমন কিছু নেই${filters}। কাছাকাছি বিকল্প নিচে দেওয়া হলো।`
        : `No exact match${filters}. These are the closest options.`;
    } else {
      const close = shown.some((entry) => !entry.exact);
      summary = bn
        ? `${exact}টি প্রজেক্ট পুরোপুরি মিলেছে${filters}।${close ? " কাছাকাছি বিকল্পও দেখাচ্ছি।" : ""}`
        : `${exact} exact ${exact === 1 ? "match" : "matches"}${filters}.${close ? " Close options are included." : ""}`;
    }

    const confirm = bn
      ? "মূল্য ও প্রাপ্যতা আমাদের টিম নিশ্চিত করবে।"
      : "Our team confirms prices and availability.";
    const question = nextQuestion(memory);
    if (question) {
      memory.asked = [...memory.asked, question].slice(-8);
      memory.pending = question;
    }

    return reply(
      [`${summary} ${confirm}`, question && questionText(question, language)].filter(Boolean).join("\n"),
      {
        sources: memory.projects.map((slug) => `property:${slug}`),
        cards: shown.map((entry) => toCard(entry.item, language, labelled ? entry : undefined)),
        actions: [
          action("consult", language),
          ...(ranked.length > shown.length ? [action("browse", language)] : []),
        ],
      },
    );
  };

  const answer: ChatService["answer"] = async (input) => {
    const message = redactContacts(input.message);
    const language = detectLanguage(input.locale, message);
    const stored: ChatState | null = input.state === undefined ? null : readState(input.state);
    const understanding = understand(message);
    const reply = (text: string, extra: Partial<ChatReply> = {}): ChatReply => ({
      answer: text,
      language,
      fallback: false,
      sources: [],
      model: "none",
      ...extra,
    });
    // What this question itself named, not what is remembered from earlier.
    let askedPlaces: string[] = [];
    let askedProject: string | undefined;
    const finish = (reply: ChatReply, memory: ChatMemory): ChatReply => {
      const result: ChatReply = {
        ...reply,
        about: {
          locations: askedPlaces,
          ...(askedProject ? { project: askedProject } : {}),
        },
      };
      if (!stored) return result;

      const turns: ChatState["messages"] = [
        ...stored.messages,
        { role: "user", content: message.slice(0, STORED_CONTENT_CHARS) },
        {
          role: "assistant",
          content: result.answer.slice(0, STORED_CONTENT_CHARS),
          ...(result.cards?.length ? { cards: result.cards } : {}),
          ...(result.actions?.length ? { actions: result.actions } : {}),
        },
      ];

      return { ...result, state: { memory, messages: turns.slice(-HISTORY_LIMIT) } };
    };

    // Small talk needs neither the database nor the model.
    const early = detectIntent(understanding, message, understanding.words);
    const baseMemory = stored?.memory ?? emptyMemory();
    if (early === "greeting") return finish(reply(greetingReply(language)), baseMemory);
    if (early === "thanks") return finish(reply(thanksReply(language)), baseMemory);
    if (early === "reset") return finish(reply(resetReply(language)), emptyMemory());

    const handover = detectHandover(understanding);
    if (handover) {
      const company = await deps.assistant.company();
      const phone = company?.phones[0] ?? deps.phone;
      const bn = language === "bn";
      const text =
        handover === "landowner"
          ? bn
            ? `আমরা জমির মালিকদের সাথে কাজ করি। নিচে অনুরোধ পাঠান, অথবা ${phone} নম্বরে কল করুন।`
            : `We work with landowners. Send a request below, or call ${phone}.`
          : bn
            ? `আমাদের টিমের একজন আপনার সাথে যোগাযোগ করতে পারেন। নিচে অনুরোধ পাঠান, অথবা ${phone} নম্বরে কল করুন।`
            : `A member of our team can get back to you. Send a request below, or call ${phone}.`;

      return finish(reply(text, { actions: [action(handover, language)] }), baseMemory);
    }

    const locations = await deps.assistant.locations();
    const named = detectLocations(understanding.text, locations);
    const placeWords = new Set(
      locations.flatMap((place) =>
        [place.name, place.area, place.city, place.slug]
          .filter(Boolean)
          .flatMap((value) => (value as string).toLowerCase().split(/[^\p{L}\p{N}]+/u)),
      ),
    );
    const titles = await deps.projectTitles();
    const allMentioned = namedProjects(understanding, titles);
    const mentioned = allMentioned[0];
    askedProject = mentioned?.slug;
    // An area inside a project's name is not a question about the area.
    askedPlaces = mentioned ? [] : named.map((place) => place.slug);
    for (const project of allMentioned) {
      for (const word of project.title.toLowerCase().split(/[^\p{L}\p{N}]+/u)) {
        placeWords.add(word);
      }
    }

    // Whatever the location matcher accepts on its own is a place, too.
    const unexplained = unexplainedWords(understanding, placeWords).filter(
      (word) => detectLocations(word, locations).length === 0,
    );
    const detected = detectIntent(understanding, message, unexplained);
    // "what about Mirpur?" names a place and nothing else: search there.
    let intent =
      detected === "open" && unexplained.length === 0 && named.length > 0 ? "search" : detected;
    const previous = stored?.memory ?? replay(input.history, locations);
    // "3" on its own answers "How many bedrooms?".
    const bare = previous.pending === "bedrooms" && understanding.text.match(/^([1-9])(?: (?:ta|টা|টি))?$/);
    if (bare) {
      understanding.slots.bedrooms = Number(bare[1]);
      intent = "search";
    }
    // "interested in a flat in Gulshan" is a requirement, not yet an enquiry.
    const { type: _type, ...requirements } = understanding.slots;
    if (intent === "enquire" && !mentioned && (named.length > 0 || Object.values(requirements).some(Boolean))) {
      intent = "search";
    }
    // A project's own name must not be read as a change of search area.
    const memory = mergeMemory(previous, understanding, mentioned ? [] : named.map((p) => p.slug));

    if (intent === "contact") {
      const company = await deps.assistant.company();

      return finish(reply(contactReply(company, language, company?.phones[0] ?? deps.phone)), memory);
    }

    if (intent === "compare") {
      const ordinals = ORDINALS.flatMap((word, index) =>
        understanding.words.includes(word) ? (previous.projects[index] ?? []) : [],
      );
      const chosen = [...allMentioned.map((project) => project.slug), ...ordinals];
      // "compare it with X": the project in hand is the other side.
      if (chosen.length === 1 && previous.focus) chosen.unshift(previous.focus);
      const slugs = [...new Set(chosen.length > 0 ? chosen : previous.projects)].slice(0, MAX_CARDS);
      // The ranking query has every column compared here: one read, not one each.
      const published = slugs.length > 1 ? await deps.candidates() : [];
      const items = slugs.flatMap((slug) => published.find((item) => item.slug === slug) ?? []);

      if (items.length < 2) {
        return finish(
          reply(
            language === "bn"
              ? "কোন দুটি প্রজেক্ট তুলনা করব? নাম লিখুন, অথবা আগে প্রজেক্ট খুঁজুন।"
              : "Which two projects should I compare? Name them, or search for projects first.",
          ),
          memory,
        );
      }

      memory.projects = items.map((item) => item.slug);
      memory.focus = undefined;

      return finish(
        reply(comparisonText(items, language), {
          sources: memory.projects.map((slug) => `property:${slug}`),
          cards: items.map((item) => toCard(item, language)),
          actions: [action("consult", language)],
        }),
        memory,
      );
    }

    if (intent === "enquire") {
      const chosen =
        mentioned?.slug ??
        (understanding.ordinal !== undefined
          ? previous.projects[understanding.ordinal]
          : (previous.focus ?? input.projectSlug));
      const project = chosen
        ? (await deps.candidates()).find((item) => item.slug === chosen)
        : undefined;
      const bn = language === "bn";

      if (project) {
        const { slug, title } = project;
        memory.focus = slug;
        askedProject = slug;

        return finish(
          reply(
            bn
              ? `${title}-এর জন্য নিচের ফর্মে জিজ্ঞাসা বা সাইট ভিজিটের অনুরোধ পাঠাতে পারেন। সময় ও প্রাপ্যতা আমাদের টিম নিশ্চিত করবে।`
              : `You can send an enquiry or request a site visit for ${title} below. Our team will confirm availability and timing.`,
            {
              sources: [`property:${slug}`],
              cards: [toCard(project, language)],
              actions: [action("visit", language, slug), action("enquire", language, slug)],
            },
          ),
          memory,
        );
      }

      return finish(
        reply(
          bn
            ? "পরামর্শ বা সাইট ভিজিটের জন্য আমাদের টিমের সাথে যোগাযোগ করুন, অথবা আগে একটি প্রজেক্ট বেছে নিন।"
            : "For a consultation or site visit, contact our team, or pick a project first.",
          { actions: [action("visit", language), action("consult", language), action("browse", language)] },
        ),
        memory,
      );
    }

    // Which single project the question is about, if any.
    const { slots } = understanding;
    const newSearch = named.length > 0 || Object.values(slots).some(Boolean);
    // "this flat" still points back; a new place, budget or status does not.
    const movedOn =
      named.length > 0 ||
      Boolean(slots.status || slots.minPrice || slots.maxPrice || slots.minArea || slots.maxArea);
    const target =
      mentioned?.slug ??
      (understanding.ordinal !== undefined
        ? previous.projects[understanding.ordinal]
        : (understanding.refersBack && !movedOn) ||
            (understanding.factFields.length > 0 && !newSearch)
          ? (input.projectSlug ?? previous.focus)
          : undefined);
    if (target) memory.focus = askedProject = target;

    if (target && (intent === "fact" || (mentioned && intent === "search"))) {
      const project = await deps.findProject(target);

      if (project) {
        const fields = understanding.factFields.length
          ? understanding.factFields
          : (["status", "price", "address"] as const).slice();

        return finish(
          reply(factReply(project, fields, language, deps.phone), {
            sources: [`property:${target}`],
            cards: [toCard(project.property, language)],
            actions: [action("visit", language, target), action("enquire", language, target)],
          }),
          memory,
        );
      }
    }

    // "How many projects do you have?" is about everything, not the last search.
    if (!target && intent === "count") {
      const overall = !newSearch && understanding.words.includes("project");
      const applied = overall ? emptyMemory() : memory;
      const context: AssistantAnswer = await deps.assistant.ask(understanding.text, {
        filters: memoryFilters(applied),
      });
      const phone = context.company?.phones[0] ?? deps.phone;
      const names = new Map(locations.map((place) => [place.slug, place.name]));
      const filters = describeFilters(applied, language, names);

      // Only a number is shown, so "the first one" still means the last list.
      if (context.properties.total === 0) {
        return finish(
          reply(`${noMatchReply(language, phone)}${filters}`, { fallback: true }),
          memory,
        );
      }

      return finish(
        reply(listReply(context, language, filters, true), {
          sources: context.properties.items.slice(0, 5).map((item) => `property:${item.slug}`),
        }),
        memory,
      );
    }

    if (!target && (intent === "search" || (intent === "fact" && newSearch))) {
      return finish(await recommend(memory, locations, language, reply), memory);
    }

    // Everything else is the model's: advice, comparisons, policies, people.
    const history = stored?.messages ?? input.history ?? [];
    const result = await deps.model.answer({
      message,
      locale: input.locale,
      projectSlug: target ?? input.projectSlug,
      history: history.slice(-PROMPT_HISTORY).map((turn) => ({
        role: turn.role,
        // Cards are not text, so the model is told which projects they showed.
        content: redactContacts(
          "cards" in turn && turn.cards?.length
            ? `Shown: ${turn.cards.map((card) => card.title).join("; ")}. ${turn.content}`
            : turn.content,
        ).slice(0, PROMPT_HISTORY_CHARS),
      })),
      retrieval: {
        text: understanding.text,
        filters: memoryFilters(memory),
        // Only filters stated in this very question may answer "no match".
        strict: newSearch,
        // Policy and people questions are not answered from listings.
        properties: Boolean(target) || !(intent === "people" || POLICY.test(understanding.text)),
      },
    });

    // The projects the answer names, in its order. Others were only looked up.
    const shown = titles
      .filter(({ slug, title }) => result.sources.includes(`property:${slug}`) && result.answer.includes(title))
      .sort((a, b) => result.answer.indexOf(a.title) - result.answer.indexOf(b.title))
      .map(({ slug }) => slug);
    if (shown.length > 0) memory.projects = shown.slice(0, 5);

    // With no answer to give, offer a person.
    return finish(
      result.fallback ? { ...result, actions: [action("support", language)] } : result,
      memory,
    );
  };

  return { answer };
};

let titleCache: { rows: ProjectTitle[]; expiresAt: number } | null = null;

export const conversationService = createConversationService({
  model: chatService,
  assistant: assistantService,
  projectTitles: async () => {
    if (!titleCache || titleCache.expiresAt <= Date.now()) {
      const rows = await prisma.property.findMany({
        where: { isPublished: true },
        select: { slug: true, title: true },
        take: 200,
      });
      titleCache = { rows, expiresAt: Date.now() + TITLE_TTL_MS };
    }

    return titleCache.rows;
  },
  findProject: findCurrentProject,
  candidates: (type) =>
    prisma.property.findMany({
      where: { isPublished: true, ...(type ? { type } : {}) },
      select: {
        slug: true,
        title: true,
        type: true,
        status: true,
        price: true,
        area: true,
        landArea: true,
        landAreaUnit: true,
        bedrooms: true,
        isFeatured: true,
        location: { select: { slug: true, name: true } },
      },
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      take: MAX_CANDIDATES,
    }),
  phone: config.chat_fallback_phone,
});
