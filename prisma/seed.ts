import { PrismaClient } from "@prisma/client";
import { ELECTION_SLUG, votingOptions } from "../src/data/candidates";

const prisma = new PrismaClient();

async function main() {
  const election = await prisma.election.upsert({
    where: { slug: ELECTION_SLUG },
    update: { name: "ELECCIÓN MUNICIPAL DISTRITAL DE EL CENEPA 2026" },
    create: { slug: ELECTION_SLUG, name: "ELECCIÓN MUNICIPAL DISTRITAL DE EL CENEPA 2026" },
  });

  for (const [listOrder, candidate] of votingOptions.entries()) {
    await prisma.candidate.upsert({
      where: { electionId_party: { electionId: election.id, party: candidate.party } },
      update: { name: candidate.name, logo: candidate.logo, listOrder },
      create: { electionId: election.id, name: candidate.name, party: candidate.party, logo: candidate.logo, listOrder },
    });
  }
}

main().finally(() => prisma.$disconnect());
