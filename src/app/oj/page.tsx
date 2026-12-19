import { getCurrentUser } from "@/lib/auth";
import {
  buildOjScoreboard,
  listUserSubmissions,
  listVisibleOjProblems,
} from "@/lib/oj-queries";
import { getOjRunnerMode } from "@/lib/oj-runner";
import { OjHubClient } from "@/components/oj/OjHubClient";

export const dynamic = "force-dynamic";

export default async function OjHubPage() {
  const user = await getCurrentUser();
  const [problems, scoreboard, submissions] = await Promise.all([
    listVisibleOjProblems(user),
    buildOjScoreboard(user, null),
    user ? listUserSubmissions(user.id, null, 50) : Promise.resolve([]),
  ]);

  return (
    <OjHubClient
      user={user}
      initialProblems={problems}
      initialScoreboard={scoreboard}
      initialSubmissions={submissions}
      runnerMode={getOjRunnerMode()}
    />
  );
}
