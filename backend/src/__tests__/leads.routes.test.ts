import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { mockLead } from "../test/fixtures";

vi.mock("../services/leads.service", () => ({
  listLeads: vi.fn(),
  getLeadById: vi.fn(),
  createLead: vi.fn(),
  updateLead: vi.fn(),
  changeLeadStatus: vi.fn(),
  deleteLead: vi.fn(),
}));

vi.mock("../services/metadata.service", () => ({
  getMetadata: vi.fn(),
}));

import { app } from "../app";
import * as leadsService from "../services/leads.service";

const mockedLeadsService = vi.mocked(leadsService);

const validLeadPayload = {
  firstName: "John",
  lastName: "Doe",
  email: "john.doe@gmail.com",
  phone: "555-1000",
  vehicleOfInterest: "2024 Toyota Camry",
  source: "Website",
  status: "New",
  dateReceived: "2024-11-15T09:00:00.000Z",
};

describe("lead routes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("GET /api/leads returns paginated leads", async () => {
    mockedLeadsService.listLeads.mockResolvedValue({
      data: [mockLead],
      meta: {
        page: 1,
        limit: 10,
        total: 1,
        totalPages: 1,
      },
    });

    const response = await request(app)
      .get("/api/leads?search=john&page=1&limit=10")
      .expect(200);

    expect(response.body.data).toHaveLength(1);
    expect(response.body.meta.total).toBe(1);
    expect(mockedLeadsService.listLeads).toHaveBeenCalledWith(
      expect.objectContaining({
        search: "john",
        page: 1,
        limit: 10,
      }),
    );
  });

  it("GET /api/leads/:id returns one lead", async () => {
    mockedLeadsService.getLeadById.mockResolvedValue(mockLead);

    const response = await request(app).get("/api/leads/lead-1").expect(200);

    expect(response.body.data.id).toBe("lead-1");
    expect(mockedLeadsService.getLeadById).toHaveBeenCalledWith("lead-1");
  });

  it("POST /api/leads creates a lead", async () => {
    mockedLeadsService.createLead.mockResolvedValue(mockLead);

    const response = await request(app)
      .post("/api/leads")
      .send(validLeadPayload)
      .expect(201);

    expect(response.body.data.id).toBe("lead-1");
    expect(mockedLeadsService.createLead).toHaveBeenCalledWith(validLeadPayload);
  });

  it("POST /api/leads returns 400 for invalid input", async () => {
    const response = await request(app)
      .post("/api/leads")
      .send({ ...validLeadPayload, email: "bad-email" })
      .expect(400);

    expect(response.body.error.code).toBe("VALIDATION_ERROR");
    expect(mockedLeadsService.createLead).not.toHaveBeenCalled();
  });

  it("PUT /api/leads/:id updates a lead", async () => {
    mockedLeadsService.updateLead.mockResolvedValue(mockLead);

    const updatePayload = { ...validLeadPayload };
    delete (updatePayload as Partial<typeof validLeadPayload>).status;

    const response = await request(app)
      .put("/api/leads/lead-1")
      .send(updatePayload)
      .expect(200);

    expect(response.body.data.id).toBe("lead-1");
    expect(mockedLeadsService.updateLead).toHaveBeenCalledWith("lead-1", updatePayload);
  });

  it("PATCH /api/leads/:id/status changes a lead status", async () => {
    mockedLeadsService.changeLeadStatus.mockResolvedValue(mockLead);

    const response = await request(app)
      .patch("/api/leads/lead-1/status")
      .send({ status: "Contacted", note: "Called customer" })
      .expect(200);

    expect(response.body.data.id).toBe("lead-1");
    expect(mockedLeadsService.changeLeadStatus).toHaveBeenCalledWith("lead-1", {
      status: "Contacted",
      note: "Called customer",
    });
  });

  it("DELETE /api/leads/:id deletes a lead", async () => {
    mockedLeadsService.deleteLead.mockResolvedValue(undefined);

    await request(app).delete("/api/leads/lead-1").expect(204);

    expect(mockedLeadsService.deleteLead).toHaveBeenCalledWith("lead-1");
  });
});
