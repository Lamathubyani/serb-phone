import { createFileRoute } from "@tanstack/react-router";
import { SerbPhoneExperience } from "@/components/iphone/PhoneExperience";

export const Route = createFileRoute("/discord/$server/$channel")({
  head: ({ params }) => ({
    meta: [
      { title: `Serb Discord | ${params.server} / ${params.channel}` },
      { name: "description", content: `Serb Discord — ${params.server} / ${params.channel}` },
      { property: "og:title", content: `Serb Discord | ${params.server} / ${params.channel}` },
      {
        property: "og:description",
        content: `Serb Discord — ${params.server} / ${params.channel}`,
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DiscordDestination,
});
function DiscordDestination() {
  const params = Route.useParams();
  return <SerbPhoneExperience discordDestination={params} />;
}
