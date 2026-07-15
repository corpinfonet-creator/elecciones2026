import { NextResponse } from "next/server";
import { getElectionResults } from "@/lib/results";

export async function GET() {
  return NextResponse.json(await getElectionResults());
}
