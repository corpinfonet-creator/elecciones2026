import { ELECTION_SLUG, votingOptions } from "@/data/candidates";
import { getPrisma } from "@/lib/prisma";

export type ElectionResult = { party: string; votes: number; percentage: number };

export async function getElectionResults() {
  try {
    const rows = await getPrisma().candidate.findMany({
      where: {
        election: { slug: ELECTION_SLUG },
        party: { in: votingOptions.map(({ party }) => party) },
      },
      select: { party: true, _count: { select: { votes: true } } },
    });
    const total = rows.reduce((sum, row) => sum + row._count.votes, 0);
    return {
      total,
      results: votingOptions.map((candidate) => {
        const votes = rows.find((row) => row.party === candidate.party)?._count.votes ?? 0;
        return { party: candidate.party, votes, percentage: total ? Number(((votes / total) * 100).toFixed(1)) : 0 };
      }),
    };
  } catch {
    return {
      total: 0,
      results: votingOptions.map(({ party }) => ({ party, votes: 0, percentage: 0 })),
    };
  }
}
