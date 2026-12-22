import { requireAuth } from "@/lib/require-auth";
import LearnScreen from "@/components/LearnScreen";
export default async function LearnPage() {
  await requireAuth("/learn"); return <LearnScreen />; }
