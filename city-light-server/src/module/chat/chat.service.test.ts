import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { PropertyStatus, PropertyType } from "../../../prisma/generated/prisma/enums";
import { AppError } from "../../utils/AppError";
import type { AssistantAnswer } from "../assistant/assistant.interface";
import { ChatProviderError, type ChatMessage } from "./chat.openrouter";
import {
  ASSISTANT_NAME,
  collapseRepeats,
  detectLanguage,
  guardModelIdentity,
  identityReply,
  sanitizeAnswer,
  unknownReply,
} from "./chat.prompt";
import { createAnswerCache, createChatService } from "./chat.service";

const COMPANY = {
  name: "City Light Properties Limited",
  legalName: "City Light Properties Limited",
  motto: "Affordable Home Solution",
  vision: "Turning desires into reality",
  establishedYear: 2004,
  about: null,
  address: "Pallabi, Dhaka 1216",
  email: "citylightpropertiesltd.bd@gmail.com",
  phones: ["01778472676"],
  mapUrl: null,
  instagramUrl: null,
  linkedinUrl: null,
};

const PROPERTY = {
  title: "City Light Mirpur Heights",
  slug: "city-light-mirpur-heights",
  description: "A residential building in Mirpur.",
  type: PropertyType.RESIDENTIAL,
  status: PropertyStatus.ONGOING,
  price: "7500000",
  area: "1250",
  bedrooms: 3,
  bathrooms: 2,
  address: "Mirpur, Dhaka",
  projectAddress: null,
  landFullLocation: null,
  designConsultant: null,
  completionDate: null,
  landArea: "5",
  landAreaUnit: "KATHA",
  buildingCount: 1,
  totalFloors: 8,
  buildingStructure: null,
  basementArea: null,
  typicalFloorArea: null,
  apartmentSize: "1250",
  carpetArea: null,
  unitsPerFloor: 2,
  totalUnits: 16,
  parkingCount: 8,
  liftCount: 1,
  staircaseCount: 1,
  thumbnail: null,
  images: [],
  isFeatured: true,
  category: { name: "Residential", slug: "residential" },
  location: { name: "Mirpur", slug: "mirpur", city: "Dhaka", area: "Mirpur" },
  amenities: [{ amenity: { name: "Parking" } }],
};

const makeContext = (overrides: Partial<AssistantAnswer> = {}): AssistantAnswer => ({
  question: "Show ongoing apartments in Mirpur",
  filters: { locationSlugs: ["mirpur"], type: PropertyType.RESIDENTIAL, status: PropertyStatus.ONGOING, searchTerms: [] },
  topics: ["properties", "company"],
  properties: {
    total: 3,
    byStatus: { UPCOMING: 0, ONGOING: 2, COMPLETED: 1 },
    byType: { RESIDENTIAL: 3, COMMERCIAL: 0, LAND: 0 },
    returned: 1,
    items: [PROPERTY],
  },
  people: { total: 0, byKind: { CHAIRMAN: 0, DIRECTOR: 0, EMPLOYEE: 0 }, items: [] },
  company: COMPANY,
  ...overrides,
});

const EMPTY_CONTEXT: AssistantAnswer = {
  question: "who won the world cup",
  filters: { locationSlugs: [], searchTerms: [] },
  topics: ["properties"],
  properties: {
    total: 0,
    byStatus: { UPCOMING: 0, ONGOING: 0, COMPLETED: 0 },
    byType: { RESIDENTIAL: 0, COMMERCIAL: 0, LAND: 0 },
    returned: 0,
    items: [],
  },
  people: { total: 0, byKind: { CHAIRMAN: 0, DIRECTOR: 0, EMPLOYEE: 0 }, items: [] },
  company: null,
};

const makeService = (
  options: {
    context?: AssistantAnswer;
    reply?: string;
    error?: Error;
    phone?: string;
  } = {},
) => {
  const calls: { retrieve: string[]; complete: ChatMessage[][] } = { retrieve: [], complete: [] };

  const service = createChatService({
    retrieve: async (question) => {
      calls.retrieve.push(question);
      return options.context ?? makeContext();
    },
    complete: async (messages) => {
      calls.complete.push(messages);
      if (options.error) {
        throw options.error;
      }
      return options.reply ?? "There are 2 ongoing projects in Mirpur.";
    },
    phone: options.phone ?? "01778472676",
  });

  return { service, calls };
};

/** The messages of the nth provider call (index access is checked). */
const sentMessages = (calls: { complete: ChatMessage[][] }, index = 0) =>
  calls.complete[index] as ChatMessage[];

describe("chat.prompt", () => {
  it("detects the visitor language from the locale or the script", () => {
    assert.equal(detectLanguage("bn", "hello"), "bn");
    assert.equal(detectLanguage("en", "হ্যালো"), "en");
    assert.equal(detectLanguage(undefined, "হ্যালো, ফ্ল্যাট আছে?"), "bn");
    assert.equal(detectLanguage(undefined, "Any flats?"), "en");
  });

  it("collapses a repeated answer into one copy", () => {
    const once = "I do not have that information. 01778472676";
    assert.equal(collapseRepeats(`${once} ${once} ${once}`), once);
    assert.equal(collapseRepeats(once), once);
  });

  it("stops a runaway repeated answer", () => {
    const phone = "01778472676";
    const runaway = `I do not have that information. I do not have that information. ${Array(8).fill(phone).join(" ")} ${Array(12).fill(`→ ${phone}`).join(" ")}`;

    const cleaned = sanitizeAnswer(runaway);

    assert.equal(cleaned.includes(phone), true);
    assert.ok(cleaned.length < 90, `too long: ${cleaned.length}`);
    assert.equal(cleaned.split(phone).length - 1 <= 2, true);
  });

  it("keeps a normal answer unchanged", () => {
    const answer = "The directors are MD SHOFIQUL ISLAM, MD ABDUL ALIM, and MD SANOWAR HOSSAIN.";
    assert.equal(sanitizeAnswer(answer), answer);
  });

  it("never reveals the model that powers the assistant", () => {
    assert.match(identityReply("en"), new RegExp(ASSISTANT_NAME));
    assert.equal(guardModelIdentity("I am Nemotron, a large language model.", "en"), identityReply("en"));
    assert.equal(guardModelIdentity("Powered by OpenRouter", "en"), identityReply("en"));

    const normal = "The directors are MD SHOFIQUL ISLAM, MD ABDUL ALIM, and MD SANOWAR HOSSAIN.";
    assert.equal(guardModelIdentity(normal, "en"), normal);
  });

  it("includes the office phone in the unknown reply", () => {
    assert.match(unknownReply("en", "01778472676"), /01778472676/);
    assert.match(unknownReply("bn", "01778472676"), /01778472676/);
  });
});

describe("chat.service", () => {
  it("grounds the model on retrieved data and forbids inventing facts", async () => {
    const { service, calls } = makeService();
    const reply = await service.answer({ message: "Show ongoing apartments in Mirpur" });

    assert.equal(calls.complete.length, 1);
    const messages = sentMessages(calls);
    const system = messages[0] as ChatMessage;
    const user = messages[1] as ChatMessage;

    assert.equal(system.role, "system");
    assert.match(system.content, /Answer the visitor using ONLY the CONTEXT/);
    assert.match(system.content, /Never invent names, prices, counts/);
    // Real retrieved facts are present in the prompt.
    assert.match(system.content, /City Light Mirpur Heights/);
    assert.match(system.content, /"total":3/);
    assert.match(system.content, /01778472676/);
    assert.equal(user.role, "user");
    assert.equal(user.content, "Show ongoing apartments in Mirpur");

    assert.equal(reply.answer, "There are 2 ongoing projects in Mirpur.");
    assert.equal(reply.fallback, false);
    assert.equal(reply.language, "en");
    assert.ok(reply.sources.includes("property:city-light-mirpur-heights"));
  });

  it("asks the model to answer in the visitor's language", async () => {
    const { service, calls } = makeService();

    await service.answer({ message: "মিরপুরে কোনো প্রজেক্ট আছে?", locale: "bn" });

    assert.match((sentMessages(calls)[0] as ChatMessage).content, /Reply in Bengali \(Bangla\)/);
  });

  it("detects Bengali from the message when no locale is sent", async () => {
    const { service } = makeService();
    const reply = await service.answer({ message: "মিরপুরে কোনো প্রজেক্ট আছে?" });

    assert.equal(reply.language, "bn");
  });

  it("keeps recent history and ends with the current question", async () => {
    const { service, calls } = makeService();
    const history = Array.from({ length: 8 }, (_, index) => ({
      role: (index % 2 === 0 ? "user" : "assistant") as "user" | "assistant",
      content: `turn ${index}`,
    }));

    await service.answer({ message: "and in Uttara?", history });

    const messages = sentMessages(calls);
    // system + last 6 history items + current question
    assert.equal(messages.length, 8);
    assert.equal(messages[0]?.role, "system");
    assert.equal(messages[1]?.content, "turn 2");
    assert.equal(messages[7]?.content, "and in Uttara?");
    assert.equal(messages[7]?.role, "user");
  });

  it("lets the model answer a free-text question that matches no property", async () => {
    const context = makeContext({
      filters: { locationSlugs: [], searchTerms: ["phone"] },
      properties: {
        total: 0,
        byStatus: { UPCOMING: 0, ONGOING: 0, COMPLETED: 0 },
        byType: { RESIDENTIAL: 0, COMMERCIAL: 0, LAND: 0 },
        returned: 0,
        items: [],
      },
      topics: ["properties", "company"],
    });
    const { service, calls } = makeService({ context, reply: "Our office is in Pallabi, Dhaka." });

    const reply = await service.answer({ message: "What is your phone number?" });

    assert.equal(calls.complete.length, 1);
    assert.equal(reply.fallback, false);
    assert.equal(reply.answer, "Our office is in Pallabi, Dhaka.");
  });

  it("answers deterministically when a property search matches nothing", async () => {
    const context = makeContext({
      filters: { locationSlugs: ["sylhet"], searchTerms: [] },
      properties: {
        total: 0,
        byStatus: { UPCOMING: 0, ONGOING: 0, COMPLETED: 0 },
        byType: { RESIDENTIAL: 0, COMMERCIAL: 0, LAND: 0 },
        returned: 0,
        items: [],
      },
      topics: ["properties", "company"],
    });
    const { service, calls } = makeService({ context });

    const reply = await service.answer({ message: "Do you have projects in Sylhet?" });

    assert.equal(calls.complete.length, 0);
    assert.equal(reply.fallback, true);
    assert.equal(reply.model, "none");
    assert.match(reply.answer, /01778472676/);
  });

  it("answers with the office phone number instead of calling the model when there is no data", async () => {
    const { service, calls } = makeService({ context: EMPTY_CONTEXT });

    const reply = await service.answer({ message: "who won the world cup" });

    assert.equal(calls.complete.length, 0);
    assert.equal(reply.fallback, true);
    assert.equal(reply.model, "none");
    assert.match(reply.answer, /01778472676/);
  });

  it("prefers the published company phone over the configured fallback", async () => {
    const { service, calls } = makeService({ phone: "9999999999" });

    await service.answer({ message: "Show flats in Mirpur" });

    const prompt = (sentMessages(calls)[0] as ChatMessage).content;
    assert.match(prompt, /01778472676/);
    assert.equal(prompt.includes("9999999999"), false);
  });

  it("retries once when the provider returns an empty or failed answer", async () => {
    let attempts = 0;
    const service = createChatService({
      retrieve: async () => makeContext(),
      complete: async () => {
        attempts += 1;
        if (attempts === 1) {
          throw new ChatProviderError("upstream", "The assistant returned an empty answer.");
        }
        return "Recovered answer";
      },
    });

    const reply = await service.answer({ message: "Show flats in Mirpur" });

    assert.equal(attempts, 2);
    assert.equal(reply.answer, "Recovered answer");
  });

  it("does not retry a 429 or a timeout", async () => {
    let attempts = 0;
    const service = createChatService({
      retrieve: async () => makeContext(),
      complete: async () => {
        attempts += 1;
        throw new ChatProviderError("rate_limited", "busy", { status: 429, retryAfterSeconds: 5 });
      },
    });

    const reply = await service.answer({ message: "Show flats in Mirpur" });
    assert.equal(attempts, 1);
    assert.equal(reply.fallback, true);
  });

  it("answers a repeated question from cache instead of calling the model again", async () => {
    let calls = 0;
    const service = createChatService({
      retrieve: async () => makeContext(),
      complete: async () => {
        calls += 1;
        return "Cached answer";
      },
      cache: createAnswerCache({ ttlMs: 60_000, maxEntries: 10 }),
    });

    await service.answer({ message: "Show flats in Mirpur" });
    await service.answer({ message: "Show flats in Mirpur" });

    assert.equal(calls, 1);
  });

  it("does not cache when the visitor sends conversation history", async () => {
    let calls = 0;
    const service = createChatService({
      retrieve: async () => makeContext(),
      complete: async () => {
        calls += 1;
        return "Fresh answer";
      },
      cache: createAnswerCache({ ttlMs: 60_000, maxEntries: 10 }),
    });

    const history = [{ role: "user" as const, content: "previous" }];
    await service.answer({ message: "Show flats in Mirpur", history });
    await service.answer({ message: "Show flats in Mirpur", history });

    assert.equal(calls, 2);
  });

  it("falls back to a database answer when the provider is rate limited", async () => {
    const { service } = makeService({
      error: new ChatProviderError("rate_limited", "busy", { status: 429, retryAfterSeconds: 9 }),
    });

    const reply = await service.answer({ message: "Show flats in Mirpur" });

    assert.equal(reply.fallback, true);
    assert.equal(reply.model, "none");
    assert.match(reply.answer, /3 properties/);
    // The fallback lists the properties themselves, not just a count.
    assert.match(reply.answer, /1\. City Light Mirpur Heights/);
    assert.match(reply.answer, /01778472676/);
  });

  it("falls back to a database answer when the provider times out", async () => {
    const { service } = makeService({ error: new ChatProviderError("timeout", "slow") });

    const reply = await service.answer({ message: "Show flats in Mirpur" });

    assert.equal(reply.fallback, true);
    assert.match(reply.answer, /01778472676/);
  });

  it("writes the fallback answer in the visitor language", async () => {
    const { service } = makeService({
      error: new ChatProviderError("rate_limited", "busy", { status: 429, retryAfterSeconds: 5 }),
    });

    const reply = await service.answer({ message: "মিরপুরে প্রজেক্ট আছে?", locale: "bn" });

    assert.equal(reply.language, "bn");
    assert.match(reply.answer, /প্রপার্টি/);
    assert.match(reply.answer, /01778472676/);
  });
});
