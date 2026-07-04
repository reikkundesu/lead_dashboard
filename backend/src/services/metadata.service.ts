import { prisma } from "../lib/prisma";

export async function getMetadata() {
  const [statuses, sources, statusCounts] = await prisma.$transaction([
    prisma.status.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.source.findMany({ orderBy: { name: "asc" } }),
    prisma.lead.groupBy({
      by: ["currentStatusId"],
      _count: { _all: true },
    }),
  ]);

  const countByStatusId = new Map(
    statusCounts.map((item) => [item.currentStatusId, item._count._all]),
  );

  return {
    statuses,
    sources,
    counts: statuses.map((status) => ({
      status: status.name,
      count: countByStatusId.get(status.id) ?? 0,
    })),
  };
}
