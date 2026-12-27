import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { PropertyStatus, PropertyType } from "../../../prisma/generated/prisma/enums";
import {
  asksForManager,
  buildPropertyFilters,
  detectDepartment,
  detectStatus,
  detectType,
  extractSearchTerms,
  isCompanyQuestion,
  isPeopleQuestion,
} from "./assistant.filters";
import { type AssistantDb, buildAssistantPropertyWhere, createAssistantService } from "./assistant.service";
import {
  publicCompanySelect,
  publicPersonSelect,
  publicPropertySelect,
} from "./assistant.select";

const LOCATIONS = [
  { slug: "mirpur", name: "Mirpur", city: "Dhaka", area: "Mirpur" },
  { slug: "pallabi", name: "Pallabi", city: "Dhaka", area: "Pallabi" },
  { slug: "uttara", name: "Uttara", city: "Dhaka", area: "Uttara" },
];

const PROPERTY_FIXTURE = {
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

const PERSON_FIXTURE = {
  kind: "DIRECTOR",
  slug: "managing-director",
  name: "MD SHOFIQUL ISLAM",
  position: "Managing Director",
  department: null,
  employeeId: null,
  bio: null,
  speech: null,
  image: "/images/about/MD SHOFIQUL ISLAM.webp",
  signatureImage: null,
  email: null,
  phone: null,
  linkedin: null,
};

const COMPANY_FIXTURE = {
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

/** A fake Prisma client that records every call it receives. */
const createFakeDb = () => {
  const calls: {
    locationFindMany: unknown[];
    propertyCount: unknown[];
    propertyGroupBy: unknown[];
    propertyFindMany: unknown[];
    personCount: unknown[];
    personGroupBy: unknown[];
    personFindMany: unknown[];
    companyFindFirst: unknown[];
  } = {
    locationFindMany: [],
    propertyCount: [],
    propertyGroupBy: [],
    propertyFindMany: [],
    personCount: [],
    personGroupBy: [],
    personFindMany: [],
    companyFindFirst: [],
  };

  const db = {
    location: {
      findMany: async (args: unknown) => {
        calls.locationFindMany.push(args);
        return LOCATIONS;
      },
    },
    property: {
      count: async (args: unknown) => {
        calls.propertyCount.push(args);
        // Deliberately different from the number of returned rows so the test
        // can prove the total comes from the count query, not from the rows.
        return 42;
      },
      groupBy: async (args: unknown) => {
        calls.propertyGroupBy.push(args);
        const by = (args as { by: string[] }).by[0];

        return by === "status"
          ? [
              { status: PropertyStatus.ONGOING, _count: { _all: 30 } },
              { status: PropertyStatus.COMPLETED, _count: { _all: 12 } },
            ]
          : [{ type: PropertyType.RESIDENTIAL, _count: { _all: 42 } }];
      },
      findMany: async (args: unknown) => {
        calls.propertyFindMany.push(args);
        return [PROPERTY_FIXTURE];
      },
    },
    person: {
      count: async (args: unknown) => {
        calls.personCount.push(args);
        return 26;
      },
      groupBy: async (args: unknown) => {
        calls.personGroupBy.push(args);
        return [
          { kind: "DIRECTOR", _count: { _all: 3 } },
          { kind: "EMPLOYEE", _count: { _all: 23 } },
        ];
      },
      findMany: async (args: unknown) => {
        calls.personFindMany.push(args);
        return [PERSON_FIXTURE];
      },
    },
    companyProfile: {
      findFirst: async (args: unknown) => {
        calls.companyFindFirst.push(args);
        return COMPANY_FIXTURE;
      },
    },
  };

  return { db: db as unknown as AssistantDb, calls };
};

// ---------------------------------------------------------------------------
// Keyword extraction
// ---------------------------------------------------------------------------

describe("assistant.filters", () => {
  it("detects the property type from common wording", () => {
    assert.equal(detectType("Do you have any apartments in Mirpur?"), PropertyType.RESIDENTIAL);
    assert.equal(detectType("Show me commercial offices"), PropertyType.COMMERCIAL);
    assert.equal(detectType("Are there plots for sale?"), PropertyType.LAND);
    assert.equal(detectType("What projects do you have?"), undefined);
  });

  it("detects the property status, including multi-word phrases", () => {
    assert.equal(detectStatus("Which projects are ongoing?"), PropertyStatus.ONGOING);
    assert.equal(detectStatus("Any buildings under construction?"), PropertyStatus.ONGOING);
    assert.equal(detectStatus("Show completed projects"), PropertyStatus.COMPLETED);
    assert.equal(detectStatus("What is upcoming?"), PropertyStatus.UPCOMING);
  });

  it("matches locations from the database, not a hardcoded list", () => {
    const filters = buildPropertyFilters("Show ongoing apartments in Mirpur", LOCATIONS);
    assert.deepEqual(filters.locationSlugs, ["mirpur"]);
    assert.equal(filters.type, PropertyType.RESIDENTIAL);
    assert.equal(filters.status, PropertyStatus.ONGOING);
  });

  it("filters by every location named in the question", () => {
    const filters = buildPropertyFilters("Compare Uttara and Pallabi projects", LOCATIONS);
    assert.deepEqual([...filters.locationSlugs].sort(), ["pallabi", "uttara"]);
  });

  it("keeps unknown place names as free-text search terms", () => {
    const filters = buildPropertyFilters("Any flats in Banani?", LOCATIONS);
    assert.deepEqual(filters.locationSlugs, []);
    assert.deepEqual(filters.searchTerms, ["banani"]);
  });

  it("does not turn keywords and stop words into search terms", () => {
    const terms = extractSearchTerms("How many ongoing apartment projects do you have?", LOCATIONS);
    assert.deepEqual(terms, []);
  });

  it("does not match a keyword inside a longer word", () => {
    assert.equal(detectType("Tell me about the island"), undefined);
  });

  it("matches a location by any word in its stored name", () => {
    const locations = [
      {
        slug: "pallabi-mirpur-12",
        name: "Pallabi, Mirpur-12",
        city: "Dhaka",
        area: "Mirpur-12, Pallabi",
      },
    ];

    const filters = buildPropertyFilters("Show me properties in Mirpur", locations);

    assert.deepEqual(filters.locationSlugs, ["pallabi-mirpur-12"]);
    assert.deepEqual(filters.searchTerms, []);
  });

  it("does not treat counting words as search terms", () => {
    assert.deepEqual(
      extractSearchTerms("How many properties do you have in total?", LOCATIONS),
      [],
    );
    assert.deepEqual(
      extractSearchTerms("Which locations do you have projects in?", LOCATIONS),
      [],
    );
  });

  it("does not turn a company contact question into a property filter", () => {
    assert.equal(isCompanyQuestion("What is your office address?"), true);
    assert.equal(isCompanyQuestion("Show me commercial offices"), false);

    const filters = buildPropertyFilters("What is your office address?", LOCATIONS);
    assert.equal(filters.type, undefined);
  });

  it("detects a department and a manager question", () => {
    assert.equal(detectDepartment("who is your finance head"), "FINANCE");
    assert.equal(detectDepartment("show me the accounts team"), "ACCOUNTS");
    assert.equal(detectDepartment("how many staff members do you have"), undefined);
    assert.equal(asksForManager("who is your finance head"), true);
    assert.equal(asksForManager("who are the directors"), false);
  });

  it("recognises people questions", () => {
    assert.equal(isPeopleQuestion("Who is the chairman?"), true);
    assert.equal(isPeopleQuestion("List your directors"), true);
    assert.equal(isPeopleQuestion("Show me flats in Mirpur"), false);
  });
});

// ---------------------------------------------------------------------------
// Where clause + public field selection
// ---------------------------------------------------------------------------

describe("public data rules", () => {
  it("always restricts properties to published rows", () => {
    const where = buildAssistantPropertyWhere({
      locationSlugs: [],
      searchTerms: [],
    });

    assert.deepEqual(where, { isPublished: true });
  });

  it("applies location, type and status filters together", () => {
    const where = buildAssistantPropertyWhere({
      locationSlugs: ["mirpur"],
      type: PropertyType.RESIDENTIAL,
      status: PropertyStatus.ONGOING,
      searchTerms: [],
    });

    assert.equal(where.isPublished, true);
    assert.equal(where.type, PropertyType.RESIDENTIAL);
    assert.equal(where.status, PropertyStatus.ONGOING);
    assert.deepEqual(where.location, { slug: { in: ["mirpur"] } });
  });

  it("adds free-text search terms as an OR group", () => {
    const where = buildAssistantPropertyWhere({
      locationSlugs: [],
      searchTerms: ["banani"],
    });

    assert.ok(Array.isArray(where.OR) && where.OR.length > 0);
    assert.equal(where.isPublished, true);
  });

  it("never selects internal columns", () => {
    assert.equal("id" in publicPropertySelect, false);
    assert.equal("isPublished" in publicPropertySelect, false);
    assert.equal("id" in publicPersonSelect, false);
    assert.equal("isPublic" in publicPersonSelect, false);
    assert.equal("displayOrder" in publicPersonSelect, false);
    assert.equal("id" in publicCompanySelect, false);
    assert.equal("slug" in publicCompanySelect, false);
    assert.equal("isPublic" in publicCompanySelect, false);
  });
});

// ---------------------------------------------------------------------------
// Service
// ---------------------------------------------------------------------------

describe("assistant.service", () => {
  it("returns database counts, not the number of returned rows", async () => {
    const { db, calls } = createFakeDb();
    const result = await createAssistantService(db).ask(
      "Show ongoing apartments in Mirpur",
    );

    assert.equal(calls.propertyCount.length, 1);
    assert.equal(result.properties.total, 42);
    assert.equal(result.properties.returned, 1);
    assert.deepEqual(result.properties.byStatus, {
      UPCOMING: 0,
      ONGOING: 30,
      COMPLETED: 12,
    });
    assert.deepEqual(result.properties.byType, {
      RESIDENTIAL: 42,
      COMMERCIAL: 0,
      LAND: 0,
    });
  });

  it("passes the parsed filters to every property query", async () => {
    const { db, calls } = createFakeDb();
    await createAssistantService(db).ask("Show ongoing apartments in Mirpur");

    const countWhere = (calls.propertyCount[0] as { where: Record<string, unknown> }).where;
    assert.equal(countWhere.isPublished, true);
    assert.equal(countWhere.type, PropertyType.RESIDENTIAL);
    assert.equal(countWhere.status, PropertyStatus.ONGOING);
    assert.deepEqual(countWhere.location, { slug: { in: ["mirpur"] } });

    const groupByWhere = (calls.propertyGroupBy[0] as { where: Record<string, unknown> }).where;
    assert.deepEqual(groupByWhere, countWhere);

    const findManyArgs = calls.propertyFindMany[0] as {
      where: Record<string, unknown>;
      select: Record<string, unknown>;
      take: number;
    };
    assert.deepEqual(findManyArgs.where, countWhere);
    assert.equal(findManyArgs.select, publicPropertySelect);
    assert.equal(findManyArgs.take, 10);
  });

  it("does not touch the people table for a property question", async () => {
    const { db, calls } = createFakeDb();
    const result = await createAssistantService(db).ask(
      "Show ongoing apartments in Mirpur",
    );

    assert.equal(calls.personCount.length, 0);
    assert.equal(calls.personFindMany.length, 0);
    assert.deepEqual(result.people, {
      total: 0,
      byKind: { CHAIRMAN: 0, DIRECTOR: 0, EMPLOYEE: 0 },
      items: [],
    });
    assert.equal(result.topics.includes("people"), false);
  });

  it("fetches only public people when the question asks about them", async () => {
    const { db, calls } = createFakeDb();
    const result = await createAssistantService(db).ask("Who is the chairman?");

    assert.equal(calls.personFindMany.length, 1);
    const args = calls.personFindMany[0] as {
      where: Record<string, unknown>;
      select: Record<string, unknown>;
    };
    assert.deepEqual(args.where, { isPublic: true });
    assert.equal(args.select, publicPersonSelect);
    assert.equal(result.people.total, 26);
    assert.equal(result.people.items.length, 1);
    assert.deepEqual(result.people.byKind, {
      CHAIRMAN: 0,
      DIRECTOR: 3,
      EMPLOYEE: 23,
    });
    assert.equal(result.topics.includes("people"), true);
  });

  it("reads only the published company profile", async () => {
    const { db, calls } = createFakeDb();
    const result = await createAssistantService(db).ask("What is your office address?");

    const args = calls.companyFindFirst[0] as {
      where: Record<string, unknown>;
      select: Record<string, unknown>;
    };
    assert.deepEqual(args.where, { isPublic: true });
    assert.equal(args.select, publicCompanySelect);
    assert.equal(result.company?.establishedYear, 2004);
    assert.equal(result.topics.includes("company"), true);
  });

  it("reads the location list from the database for every question", async () => {
    const { db, calls } = createFakeDb();
    await createAssistantService(db).ask("Show me flats");

    assert.equal(calls.locationFindMany.length, 1);
  });

  it("drops free-text terms when they would return nothing", async () => {
    const db = {
      location: { findMany: async () => LOCATIONS },
      property: {
        // A query with free-text terms (OR group) matches nothing; the
        // relaxed query without them matches the three published properties.
        count: async (args: { where?: { OR?: unknown } }) => (args.where?.OR ? 0 : 3),
        groupBy: async () => [],
        findMany: async () => [PROPERTY_FIXTURE],
      },
      person: {
        count: async () => 0,
        groupBy: async () => [],
        findMany: async () => [],
      },
      companyProfile: { findFirst: async () => COMPANY_FIXTURE },
    } as unknown as AssistantDb;

    const result = await createAssistantService(db).ask("best properties in Banani");

    assert.equal(result.properties.total, 3);
    assert.deepEqual(result.filters.searchTerms, []);
  });

  it("applies no filter when the question has no recognisable terms", async () => {
    const { db, calls } = createFakeDb();
    const result = await createAssistantService(db).ask("hello");

    assert.deepEqual(result.filters, {
      locationSlugs: [],
      type: undefined,
      status: undefined,
      searchTerms: [],
    });
    assert.deepEqual(
      (calls.propertyCount[0] as { where: unknown }).where,
      { isPublished: true },
    );
  });
});



