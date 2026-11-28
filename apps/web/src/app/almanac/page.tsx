import { Almanac } from "@rorz/almanac";
// biome-ignore lint/correctness/noUndeclaredDependencies: Vinext provides this Next.js-compatible module.
import type { Metadata } from "next";
import { SITE_LOCALE, SITE_NAME } from "@/lib/seo/site.ts";

const description = "An index of Rory McMeekin’s sites, tools and collections.";
const metadata: Metadata = {
  alternates: {
    canonical: "/almanac",
  },
  description,
  openGraph: {
    description,
    locale: SITE_LOCALE,
    siteName: SITE_NAME,
    title: `Almanac — ${SITE_NAME}`,
    type: "website",
    url: "/almanac",
  },
  title: "Almanac",
  twitter: {
    card: "summary",
    description,
    title: `Almanac — ${SITE_NAME}`,
  },
};

const AlmanacPage = () => <Almanac current="rorz.io" />;

// biome-ignore lint/style/useComponentExportOnlyModules: App Router pages export metadata beside the component.
export { metadata };
export default AlmanacPage;
