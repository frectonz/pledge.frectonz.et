import { createFileRoute } from "@tanstack/react-router";
import { Certificate } from "~/components/Certificate";
import { Hero } from "~/components/Hero";
import { PledgeCall } from "~/components/PledgeCall";
import { RecommendForm } from "~/components/RecommendForm";
import { Timeline } from "~/components/Timeline";
import { getTimeline } from "~/server/timeline";

export const Route = createFileRoute("/")({
  loader: () => getTimeline(),
  component: Home,
});

function Home() {
  const timeline = Route.useLoaderData();

  return (
    <main className="animate-in">
      <Hero timeline={timeline} />

      <Timeline
        timeline={timeline}
        start={<Certificate />}
        end={<RecommendForm sitekey={timeline.turnstileSitekey} />}
      />

      <PledgeCall />
    </main>
  );
}
