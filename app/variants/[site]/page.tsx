import "../variants.css";
import Variant from "../../../components/Variants";
export function generateStaticParams() {
  return Array.from({ length: 17 }, (_, i) => ({ site: `site${String(i + 4).padStart(2, "0")}` }));
}
export default async function Page({ params }: { params: Promise<{ site: string }> }) {
  const { site } = await params;
  return <Variant site={site} />;
}
