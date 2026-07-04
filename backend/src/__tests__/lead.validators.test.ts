import { describe, expect, it } from "vitest";
import {
  createLeadSchema,
  listLeadsQuerySchema,
} from "../validators/lead.validators";

describe("lead validators", () => {
  it("applies default list query values", () => {
    const query = listLeadsQuerySchema.parse({});

    expect(query).toEqual({
      search: "",
      status: "",
      source: "",
      sortBy: "dateReceived",
      sortOrder: "desc",
      page: 1,
      limit: 10,
    });
  });

  it("rejects invalid create lead payloads", () => {
    const result = createLeadSchema.safeParse({
      firstName: "",
      lastName: "Doe",
      email: "not-an-email",
      phone: "555-1000",
      vehicleOfInterest: "2024 Toyota Camry",
      source: "Website",
      status: "New",
      dateReceived: "bad-date",
    });

    expect(result.success).toBe(false);
  });
});
