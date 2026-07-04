import fs from "node:fs/promises";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const STATUS_ORDER: Record<string, number> = {
  New: 1,
  Contacted: 2,
  Qualified: 3,
  "Follow-Up": 4,
  Lost: 5,
};

type SeedLead = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  vehicleOfInterest: string;
  status: string;
  dateReceived: string;
  source: string;
};

async function main() {
  const existingLeads = await prisma.lead.count();

  if (existingLeads > 0) {
    console.log(`Database already has ${existingLeads} leads. Skipping seed.`);
    return;
  }

  const leadsPath = path.join(__dirname, "../data/leads.json");
  const raw = await fs.readFile(leadsPath, "utf8");
  const leads = JSON.parse(raw) as SeedLead[];

  const uniqueStatuses = Array.from(new Set(leads.map((lead) => lead.status)));
  const uniqueSources = Array.from(new Set(leads.map((lead) => lead.source)));

  const statusMap = new Map<string, string>();
  const sourceMap = new Map<string, string>();

  for (const name of uniqueStatuses) {
    const status = await prisma.status.upsert({
      where: { name },
      update: { sortOrder: STATUS_ORDER[name] ?? 99 },
      create: { name, sortOrder: STATUS_ORDER[name] ?? 99 },
    });
    statusMap.set(name, status.id);
  }

  for (const name of uniqueSources) {
    const source = await prisma.source.upsert({
      where: { name },
      update: {},
      create: { name },
    });
    sourceMap.set(name, source.id);
  }

  for (const lead of leads) {
    const sourceId = sourceMap.get(lead.source);
    const statusId = statusMap.get(lead.status);

    if (!sourceId || !statusId) {
      throw new Error(`Missing source/status for lead ${lead.id}`);
    }

    await prisma.lead.create({
      data: {
        id: lead.id,
        firstName: lead.firstName,
        lastName: lead.lastName,
        email: lead.email,
        phone: lead.phone,
        vehicleOfInterest: lead.vehicleOfInterest,
        dateReceived: new Date(lead.dateReceived),
        sourceId,
        currentStatusId: statusId,
        statusHistory: {
          create: {
            toStatusId: statusId,
            note: "Initial status from seed data",
            changedAt: new Date(lead.dateReceived),
          },
        },
      },
    });
  }

  console.log(`Seeded ${leads.length} leads.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
