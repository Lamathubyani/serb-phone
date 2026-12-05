import { createFileRoute } from "@tanstack/react-router";
import { SerbPhoneExperience } from "@/components/iphone/PhoneExperience";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "سرب | Serb" },
      {
        name: "description",
        content: "سرب | Serb",
      },
      { property: "og:title", content: "سرب | Serb" },
      {
        property: "og:description",
        content: "سرب | Serb",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SerbPhoneExperience,
});
