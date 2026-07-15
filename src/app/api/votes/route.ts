import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { ELECTION_SLUG, votingOptions } from "@/data/candidates";
import { getPrisma } from "@/lib/prisma";
import { getIpHash } from "@/lib/request-ip";
import { voteSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const parsed = voteSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Solicitud de voto inválida." }, { status: 400 });
  try {
    const prisma = getPrisma();
    const ipHash = getIpHash(request);
    await prisma.$transaction(async (tx) => {
      const election = await tx.election.findUnique({ where: { slug: ELECTION_SLUG } });
      if (!election?.isActive) throw new Error("ELECTION_CLOSED");
      if (!votingOptions.some((option) => option.party === parsed.data.candidateKey)) throw new Error("INVALID_VERIFICATION");
      const candidate = await tx.candidate.findUnique({ where: { electionId_party: { electionId: election.id, party: parsed.data.candidateKey } } });
      const verification = await tx.electorVerification.findUnique({ where: { id: parsed.data.verificationId } });
      if (!candidate || !verification || verification.electionId !== election.id || verification.consumedAt) throw new Error("INVALID_VERIFICATION");

      // La IP solo se conserva como señal agregada de riesgo; nunca bloquea el voto.
      await tx.ipVoteCounter.upsert({
        where: { electionId_ipHash: { electionId: election.id, ipHash } },
        create: { electionId: election.id, ipHash, voteCount: 1 },
        update: { voteCount: { increment: 1 } },
      });

      await tx.vote.create({ data: { electionId: election.id, candidateId: candidate.id, verificationId: verification.id } });
      await tx.electorVerification.update({ where: { id: verification.id }, data: { consumedAt: new Date() } });
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return NextResponse.json({ error: "Este elector ya emitió su voto." }, { status: 409 });
    if (error instanceof Error && error.message === "INVALID_VERIFICATION") return NextResponse.json({ error: "La validación expiró o ya fue utilizada." }, { status: 409 });
    return NextResponse.json({ error: "No se pudo registrar el voto." }, { status: 500 });
  }
}
