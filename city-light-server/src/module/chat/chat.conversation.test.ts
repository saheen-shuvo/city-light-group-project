import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { AssistantFilters, AssistantLocation } from "../assistant/assistant.interface";
import { createConversationService } from "./chat.conversation";
import { emptyMemory, HISTORY_LIMIT, readState } from "./chat.memory";
import { nextQuestion, rankProperties } from "./chat.recommend";
import { redactContacts } from "./chat.redact";
import type { Candidate } from "./chat.recommend";
import type { ChatInput } from "./chat.service";
import { normalizeQuestion, understand } from "./chat.understanding";

const place = (slug: string, name: string, area: string) =>
  ({ id: slug, slug, name, area, city: "Dhaka" }) as unknown as AssistantLocation;

const listing = (slug: string, extra: Partial<Candidate> = {}): Candidate => ({
  slug,
  title: slug,
  type: "RESIDENTIAL",
  status: "ONGOING",
  price: 5_000_000,
  area: 1200,
  landArea: null,
  landAreaUnit: null,
  bedrooms: 3,
  isFeatured: false,
  location: { slug: "gulshan-2", name: "Gulshan 2" },
  ...extra,
});

const setup = () => {
  const asked: AssistantFilters[] = [];
  const modelInputs: ChatInput[] = [];
  const items = ["first-home", "second-home"].map((slug) => listing(slug));
  const searched: (string | undefined)[] = [];
  const service = createConversationService({
    phone: "0100",
    candidates: async (type) => {
      searched.push(type);
      return items;
    },
    projectTitles: async () => [{ slug: "green-villa", title: "Green Villa Homes" }],
    findProject: async (slug) => ({ property: listing(slug) }) as never,
    assistant: {
      locations: async () => [
        place("gulshan-2", "Gulshan 2", "Gulshan"),
        place("pallabi", "Pallabi", "Mirpur"),
      ],
      company: async () => null,
      ask: async (_question, request) => {
        asked.push(request?.filters as AssistantFilters);

        return {
          company: null,
          properties: {
            total: items.length,
            byStatus: { ONGOING: 2, COMPLETED: 0, UPCOMING: 0 },
            // Another order than the recommendations, as in the database.
            items: [...items].reverse(),
          },
        } as never;
      },
    },
    model: {
      answer: async (input) => {
        modelInputs.push(input);

        return { answer: "model", language: "en", fallback: false, sources: [], model: "m" };
      },
    },
  });

  let state: unknown = null;
  const say = async (message: string) => {
    const reply = await service.answer({ message, locale: "en", state });
    state = reply.state;

    return { reply, state: readState(state) };
  };

  return { say, service, asked, modelInputs, searched };
};

describe("contact redaction", () => {
  it("removes phones and emails in either script", () => {
    for (const text of [
      "call 01712-345678",
      "+880 1712 345678",
      "০১৭১২৩৪৫৬৭৮",
      "+44 20 7946 0958",
      "a.b+c@example.com",
    ]) {
      const clean = redactContacts(text);
      assert.match(clean, /removed\]/, text);
      assert.doesNotMatch(clean, /345678|৩৪৫৬|7946|@/, text);
    }
  });

  it("removes landlines, unusual spellings, handles and profile links", () => {
    for (const text of [
      "02-9876543",
      "031 2523456",
      "029876543",
      "০২-৯৮৭৬৫৪৩",
      "1712-345678",
      "017–1234–5678",
      "017\u200B12345678",
      "rahim at gmail dot com",
      "rahim(at)yahoo(dot)com",
      "wa.me/8801712345678",
      "https://www.facebook.com/rahim.uddin",
      "telegram @rahim_uddin",
    ]) {
      const clean = redactContacts(text);
      assert.match(clean, /removed\]/, text);
      assert.doesNotMatch(clean, /rahim|876543|345678|৬৫৪৩|2523456|5678/, text);
    }
  });

  it("keeps ranges, dates and ordinary words", () => {
    for (const text of [
      "budget 5000000-8000000",
      "1200-1500 sft, 0.5 katha",
      "12,500,000 taka",
      "handover 05-01-2027 or 01/05/2027 or 2027-01-05",
      "flats at Gulshan.com road 07",
      "price 1500000000",
    ]) {
      assert.equal(redactContacts(text), text);
    }
  });

  it("keeps prices, sizes and years", () => {
    const text = "budget 10000000 to 25000000 taka, 1250 sqft, 2027";
    assert.equal(redactContacts(text), text);
  });
});

describe("understanding", () => {
  it("reads Bangla and Banglish into one vocabulary", () => {
    assert.equal(normalizeQuestion("মিরপুরে ফ্ল্যাট আছে?"), "mirpur flat আছে");
    const banglish = understand("gulshan e 3 bed flat, 80lakh er moddhe");
    assert.equal(banglish.slots.bedrooms, 3);
    assert.equal(banglish.slots.maxPrice, 8_000_000);
    assert.equal(understand("১.৫ কোটি টাকার মধ্যে").slots.maxPrice, 15_000_000);
  });
});

describe("conversation", () => {
  it("answers greetings without retrieval or a model", async () => {
    const { say, asked, modelInputs, searched } = setup();

    await say("Hello");
    await say("thank you so much");

    assert.equal(asked.length + modelInputs.length + searched.length, 0);
  });

  it("keeps preferences across follow-ups and replaces changed ones", async () => {
    const { say, modelInputs } = setup();

    await say("3 bedroom flat in Gulshan under 80 lakh");
    let { state } = await say("what about Mirpur?");
    assert.deepEqual(state.memory.locations, ["pallabi"]);
    assert.equal(state.memory.maxPrice, 8_000_000);
    assert.equal(state.memory.bedrooms, 3);

    ({ state } = await say("actually my budget is 2 crore"));
    assert.equal(state.memory.maxPrice, 20_000_000);

    ({ state } = await say("any location"));
    assert.deepEqual(state.memory.locations, []);
    assert.equal(state.memory.maxPrice, 20_000_000);
    assert.equal(modelInputs.length, 0);
  });

  it("resolves the listed project a follow-up points at", async () => {
    const { say } = setup();

    await say("show flats in Gulshan");
    const { reply } = await say("price of the second one");

    assert.equal(reply.answer, "second-home — price: BDT 50,00,000.");
    assert.match((await say("eta er size koto?")).reply.answer, /second-home — size: 1200 sqft/);
  });

  it("stores bounded, redacted history", async () => {
    const { say, modelInputs } = setup();
    let last = await say("do you have a gym? my number is 01712345678");

    for (let turn = 0; turn < 15; turn += 1) {
      last = await say("Hello");
    }

    assert.equal(last.state.messages.length, HISTORY_LIMIT);
    assert.doesNotMatch(JSON.stringify(modelInputs), /01712345678/);
  });

  it("ignores stored state it cannot validate", () => {
    assert.deepEqual(readState({ memory: { type: "CASTLE" } }).messages, []);
  });

  it("rebuilds preferences from browser history when there is no session", async () => {
    const { service, searched } = setup();

    const reply = await service.answer({
      message: "under 1 crore",
      history: [{ role: "user", content: "commercial space in Mirpur" }],
    });

    assert.deepEqual(searched, ["COMMERCIAL"]);
    assert.match(reply.answer, /Pallabi/);
  });
});

describe("recommendations", () => {
  const wants = {
    ...emptyMemory(),
    type: "RESIDENTIAL" as const,
    locations: ["gulshan-2"],
    maxPrice: 6_000_000,
    bedrooms: 3,
  };
  const elsewhere = { slug: "pallabi", name: "Pallabi" };

  it("puts exact matches first and says how the others differ", () => {
    const ranked = rankProperties(
      [
        listing("elsewhere", { location: elsewhere }),
        listing("dearer", { price: 7_000_000 }),
        listing("exact"),
        listing("unpriced", { price: null }),
        listing("far-too-dear", { price: 20_000_000 }),
        listing("plot", { type: "LAND" }),
        listing("one-bed", { bedrooms: 1 }),
      ],
      wants,
      "en",
    );

    assert.deepEqual(
      ranked.map((entry) => [entry.item.slug, entry.exact]),
      [["exact", true], ["dearer", false], ["unpriced", false], ["elsewhere", false]],
    );
    assert.deepEqual(ranked[1]?.notes, ["over your budget"]);
    assert.deepEqual(ranked[2]?.notes, ["price not listed"]);
  });

  it("offers nothing when no stated requirement is met", () => {
    const only = { ...emptyMemory(), locations: ["banani"] };
    assert.deepEqual(rankProperties([listing("a")], only, "en"), []);
  });

  it("never asks for something already known or already asked", () => {
    assert.equal(nextQuestion(emptyMemory()), "location");
    assert.equal(nextQuestion(wants), null);
    assert.equal(nextQuestion({ ...emptyMemory(), asked: ["location"] }), "budget");
  });

  it("asks one follow-up at a time and takes a bare number as the answer", async () => {
    const { say, modelInputs } = setup();

    let turn = await say("show flats in Gulshan");
    assert.match(turn.reply.answer, /What is your budget\?$/);
    assert.equal(turn.reply.cards?.[0]?.match?.exact, true);

    turn = await say("80 lakh");
    assert.match(turn.reply.answer, /How many bedrooms/);
    turn = await say("3");
    assert.equal(turn.state.memory.bedrooms, 3);
    assert.doesNotMatch(turn.reply.answer, /\?/);
    assert.equal(modelInputs.length, 0);
  });

  it("does not repeat a question the visitor passed over", async () => {
    const { say } = setup();

    await say("show flats");
    assert.doesNotMatch((await say("show flats")).reply.answer, /Which area/);
  });

  it("compares, then points to the enquiry options, without a model", async () => {
    const { say, modelInputs } = setup();

    await say("show flats in Gulshan");
    const compared = (await say("compare the first and second")).reply;
    assert.match(compared.answer, /Price: 1\) BDT 50,00,000 \| 2\) BDT 50,00,000/);
    assert.equal(compared.cards?.length, 2);

    const visit = (await say("I want to visit the second one")).reply;
    assert.deepEqual(
      visit.actions?.map((item) => [item.kind, item.slug]),
      [["visit", "second-home"], ["enquire", "second-home"]],
    );
    assert.doesNotMatch(visit.answer, /booked|confirmed your/i);

    for (const message of ["eta vs first", "site visit korte chai", "প্রথম ও দ্বিতীয় তুলনা করুন"]) {
      assert.ok((await say(message)).reply.actions?.length, message);
    }
    assert.equal(modelInputs.length, 0);
  });

  it("treats buying words as requirements, but leaves open questions to the model", async () => {
    const { say, modelInputs, searched } = setup();

    for (const message of [
      "I want to buy a flat for my family in Gulshan under 1 crore",
      "recommend a flat",
      "gulshan e flat kinte chai",
      "gulshan e 3 bed flat 2 crore er moddhe kinte chai",
      "I am interested in a 3 bed flat in Gulshan",
    ]) {
      await say(message);
    }
    assert.equal(searched.length, 5);
    assert.equal(modelInputs.length, 0);

    await say("is Gulshan a good area for a family?");
    await say("how do I buy a flat?");
    assert.equal(modelInputs.length, 2);
  });
});

describe("human handover", () => {
  it("offers the team for people, complaints and land, without a model", async () => {
    const { say, modelInputs, searched } = setup();
    const kind = async (message: string) => (await say(message)).reply.actions?.[0]?.kind;

    for (const message of [
      "I want to talk to a human",
      "please call me",
      "amake call korun",
      "I have a complaint",
      "আমার একটি অভিযোগ আছে",
    ]) {
      assert.equal(await kind(message), "support", message);
    }
    for (const message of [
      "I have 5 katha land in Uttara",
      "amar uttara te jomi ache",
      "আমার জমি আছে",
      "joint venture",
    ]) {
      assert.equal(await kind(message), "landowner", message);
    }
    assert.equal(modelInputs.length + searched.length, 0);
  });

  it("does not mistake a search or a question for an offer of land", async () => {
    const { say } = setup();

    for (const message of [
      "do you have land in Uttara?",
      "amar budget e jomi ache?",
      "how does a land partnership work?",
      "What is your office address?",
    ]) {
      const kinds = (await say(message)).reply.actions?.map((item) => item.kind) ?? [];
      assert.ok(!kinds.includes("landowner") && !kinds.includes("support"), message);
    }
  });
});

describe("what a question was about", () => {
  it("counts only what the question itself named", async () => {
    const { say } = setup();
    const about = async (message: string) => (await say(message)).reply.about;

    assert.deepEqual(await about("show flats in Gulshan"), { locations: ["gulshan-2"] });
    assert.deepEqual(await about("price of the second one"), {
      locations: [],
      project: "second-home",
    });
    // Still in focus, but not what is being asked.
    assert.deepEqual(await about("do you have a gym?"), { locations: [] });
  });
});

describe("what \"the first one\" means", () => {
  it("is the last list shown, not one that was only counted", async () => {
    const { say } = setup();
    const { state } = await say("show flats in Gulshan");
    const counted = await say("how many projects do you have");

    assert.match(counted.reply.answer, /2 projects match/);
    assert.deepEqual(counted.state.memory.projects, state.memory.projects);
  });
});
