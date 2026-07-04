import { Prisma } from "@prisma/client";
import { randomUUID } from "node:crypto";
import { prisma } from "../lib/prisma";
import { HttpError } from "../lib/httpError";
import type {
  ChangeStatusInput,
  CreateLeadInput,
  ListLeadsQuery,
  UpdateLeadInput,
} from "../validators/lead.validators";

const includeLeadRelations = {
  source: true,
  currentStatus: true,
} satisfies Prisma.LeadInclude;

const includeLeadDetailRelations = {
  source: true,
  currentStatus: true,
  statusHistory: {
    include: {
      fromStatus: true,
      toStatus: true,
    },
    orderBy: {
      changedAt: "desc",
    },
  },
} satisfies Prisma.LeadInclude;

export function serializeLead(lead: any) {
  return {
    id: lead.id,
    firstName: lead.firstName,
    lastName: lead.lastName,
    email: lead.email,
    phone: lead.phone,
    vehicleOfInterest: lead.vehicleOfInterest,
    dateReceived: lead.dateReceived,
    createdAt: lead.createdAt,
    updatedAt: lead.updatedAt,
    source: lead.source,
    status: lead.currentStatus,
    statusHistory: lead.statusHistory?.map((history: any) => ({
      id: history.id,
      changedAt: history.changedAt,
      note: history.note,
      fromStatus: history.fromStatus,
      toStatus: history.toStatus,
    })),
  };
}

async function getOrCreateSource(name: string) {
  return prisma.source.upsert({
    where: { name },
    update: {},
    create: { name },
  });
}

async function getStatusOrThrow(name: string) {
  const status = await prisma.status.findUnique({ where: { name } });

  if (!status) {
    throw new HttpError(400, `Unknown status: ${name}`, "INVALID_STATUS");
  }

  return status;
}

export async function listLeads(query: ListLeadsQuery) {
  const where: Prisma.LeadWhereInput = {};
  const trimmedSearch = query.search.trim();

  if (trimmedSearch) {
    where.OR = [
      { firstName: { contains: trimmedSearch, mode: "insensitive" } },
      { lastName: { contains: trimmedSearch, mode: "insensitive" } },
      { email: { contains: trimmedSearch, mode: "insensitive" } },
      { phone: { contains: trimmedSearch, mode: "insensitive" } },
      { vehicleOfInterest: { contains: trimmedSearch, mode: "insensitive" } },
    ];
  }

  if (query.status) {
    where.currentStatus = { name: query.status };
  }

  if (query.source) {
    where.source = { name: query.source };
  }

  let orderBy: Prisma.LeadOrderByWithRelationInput;

  if (query.sortBy === "status") {
    orderBy = { currentStatus: { sortOrder: query.sortOrder } };
  } else if (query.sortBy === "source") {
    orderBy = { source: { name: query.sortOrder } };
  } else {
    orderBy = { [query.sortBy]: query.sortOrder };
  }

  const skip = (query.page - 1) * query.limit;

  const [total, leads] = await prisma.$transaction([
    prisma.lead.count({ where }),
    prisma.lead.findMany({
      where,
      include: includeLeadRelations,
      orderBy,
      skip,
      take: query.limit,
    }),
  ]);

  return {
    data: leads.map(serializeLead),
    meta: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
    },
  };
}

export async function getLeadById(id: string) {
  const lead = await prisma.lead.findUnique({
    where: { id },
    include: includeLeadDetailRelations,
  });

  if (!lead) {
    throw new HttpError(404, "Lead not found", "LEAD_NOT_FOUND");
  }

  return serializeLead(lead);
}

export async function createLead(input: CreateLeadInput) {
  const source = await getOrCreateSource(input.source);
  const status = await getStatusOrThrow(input.status);

  const lead = await prisma.lead.create({
    data: {
      id: randomUUID(),
      firstName: input.firstName,
      lastName: input.lastName,
      email: input.email,
      phone: input.phone || null,
      vehicleOfInterest: input.vehicleOfInterest,
      dateReceived: new Date(input.dateReceived),
      sourceId: source.id,
      currentStatusId: status.id,
      statusHistory: {
        create: {
          toStatusId: status.id,
          note: "Lead created",
        },
      },
    },
    include: includeLeadDetailRelations,
  });

  return serializeLead(lead);
}

export async function updateLead(id: string, input: UpdateLeadInput) {
  const existing = await prisma.lead.findUnique({ where: { id } });

  if (!existing) {
    throw new HttpError(404, "Lead not found", "LEAD_NOT_FOUND");
  }

  const source = await getOrCreateSource(input.source);

  const lead = await prisma.lead.update({
    where: { id },
    data: {
      firstName: input.firstName,
      lastName: input.lastName,
      email: input.email,
      phone: input.phone || null,
      vehicleOfInterest: input.vehicleOfInterest,
      dateReceived: new Date(input.dateReceived),
      sourceId: source.id,
    },
    include: includeLeadDetailRelations,
  });

  return serializeLead(lead);
}

export async function changeLeadStatus(id: string, input: ChangeStatusInput) {
  const targetStatus = await getStatusOrThrow(input.status);

  const existing = await prisma.lead.findUnique({
    where: { id },
    include: { currentStatus: true },
  });

  if (!existing) {
    throw new HttpError(404, "Lead not found", "LEAD_NOT_FOUND");
  }

  const lead = await prisma.$transaction(async (tx) => {
    await tx.leadStatusHistory.create({
      data: {
        leadId: id,
        fromStatusId: existing.currentStatusId,
        toStatusId: targetStatus.id,
        note: input.note || `Status changed from ${existing.currentStatus.name} to ${targetStatus.name}`,
      },
    });

    return tx.lead.update({
      where: { id },
      data: { currentStatusId: targetStatus.id },
      include: includeLeadDetailRelations,
    });
  });

  return serializeLead(lead);
}

export async function deleteLead(id: string) {
  const existing = await prisma.lead.findUnique({ where: { id } });

  if (!existing) {
    throw new HttpError(404, "Lead not found", "LEAD_NOT_FOUND");
  }

  await prisma.lead.delete({ where: { id } });
}
