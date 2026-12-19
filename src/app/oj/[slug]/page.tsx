import { notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getOjProblemDetailBySlug, listUserSubmissions } from "@/lib/oj-queries";
import { getOjRunnerMode } from "@/lib/oj-runner";
import { OjWorkspaceClient } from "@/components/oj/OjWorkspaceClient";

export const dynamic = "force-dynamic";

export default async function OjProblemWorkspacePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const user = await getCurrentUser();
  const problem = await getOjProblemDetailBySlug(slug, user);
  if (!problem) notFound();

  const submissions = user ? await listUserSubmissions(user.id, problem.id, 20) : [];

  return (
    <OjWorkspaceClient
      user={user}
      initialProblem={problem}
      initialSubmissions={submissions}
      runnerMode={getOjRunnerMode()}
    />
  );
}
