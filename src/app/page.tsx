import { VotingFlow } from "@/components/voting-flow";
import { candidates } from "@/data/candidates";
import { getElectionResults } from "@/lib/results";

export const dynamic = "force-dynamic";

export default async function Home() {
  const { results } = await getElectionResults();
  return <VotingFlow candidates={[...candidates]} initialResults={results} />;
}
