import { config } from "@/lib/db";
import Site from "./site";
export const dynamic = "force-dynamic";
export default async function Page() {
  const c = await config();
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "LocalBusiness",
            name: c.name,
            telephone: c.phone,
            areaServed: "JO",
          }).replaceAll("<", "\\u003c"),
        }}
      />
      <Site c={c} />
    </>
  );
}
