import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { ELECTION_SLUG } from "@/data/candidates";
import { ElectorNotFoundError, encryptDni, hashDni, IdentityUnavailableError, verifyElector } from "@/lib/identity";
import { getPrisma } from "@/lib/prisma";
import { verifyDniSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const parsed = verifyDniSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  try {
    const elector = await verifyElector(parsed.data.dni);
    const prisma = getPrisma();
    const election = await prisma.election.findUnique({ where: { slug: ELECTION_SLUG } });
    if (!election) return NextResponse.json({ error: "La elección todavía no fue inicializada." }, { status: 503 });
    const verification = await prisma.electorVerification.create({
      data: { electionId: election.id, dniHash: hashDni(parsed.data.dni), dni: parsed.data.dni, encryptedDni: encryptDni(parsed.data.dni), maskedDni: `****${parsed.data.dni.slice(-4)}`, fullName: elector.fullName, provider: elector.provider },
      select: { id: true, fullName: true, maskedDni: true },
    });
    return NextResponse.json(verification);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return NextResponse.json({ error: "Este elector ya fue validado para esta elección." }, { status: 409 });
    if (error instanceof ElectorNotFoundError) return NextResponse.json({ error: error.message }, { status: 404 });
    if (error instanceof IdentityUnavailableError) return NextResponse.json({ error: error.message }, { status: 503 });
    return NextResponse.json({ error: "No se pudo validar el DNI." }, { status: 500 });
  }
}
