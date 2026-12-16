import { PlaygroundClient } from "@/components/noro-data/PlaygroundClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "SelfRelay Data playground",
  description: "Run FX and web endpoints against your SelfRelay Data key.",
};

export default function PlaygroundPage() {
  return <PlaygroundClient />;
}
