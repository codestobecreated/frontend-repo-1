import type { Metadata } from "next";
import ProductDetailClient from "./ProductDetailClient";
import { SITE_URL } from "@/app/ui/baceurl";
import { OG_IMAGE_URL, ORG_ID, breadcrumbJsonLd, jsonLdHtml, fitTitle, fitDescription } from "@/app/ui/seo";
import { detailedProducts } from "../productData";

export async function generateStaticParams() {
  return Object.keys(detailedProducts).map((id) => ({ id }));
}

const isAc = (subtitle: string) => /\bAC\b/.test(subtitle);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const product = detailedProducts[id];
  const canonical = `${SITE_URL}/business/products/${id}`;
  const name = product?.name ?? id.toUpperCase().replace(/-/g, " ");
  const kind = product && isAc(product.subtitle) ? "AC EV Charger" : "DC Fast EV Charger";
  const title = fitTitle(`${name} ${product?.power ?? ""} ${kind} | Relux Electric`.replace(/\s+/g, " "));
  const description = product
    ? fitDescription(`${product.subtitle} by Relux Electric. ${product.description}`)
    : `Specifications of the ${name} EV charger by Relux Electric.`;

  return {
    // Products are hidden from the site for now: keep the pages reachable but out of search results.
    robots: { index: false, follow: true },
    title,
    description,
    alternates: {
      canonical,
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: "Relux Electric",
      images: [OG_IMAGE_URL],
    },
  };
}

export default async function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = detailedProducts[id];
  const url = `${SITE_URL}/business/products/${id}`;

  // Product schema from the spec sheet only: no price, rating or availability claims.
  const schema = product && {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        "@id": `${url}#product`,
        name: `${product.name} ${product.power} ${isAc(product.subtitle) ? "AC" : "DC"} EV charger`,
        description: `${product.subtitle}. ${product.description}`,
        url,
        image: product.images.length ? product.images : [OG_IMAGE_URL],
        brand: { "@type": "Brand", name: "Relux Electric" },
        manufacturer: { "@id": ORG_ID },
        category: isAc(product.subtitle) ? "AC electric vehicle charger" : "DC fast electric vehicle charger",
        additionalProperty: [
          ...product.specsHighlightsBar.map((s) => ({ "@type": "PropertyValue", name: s.sub, value: s.label })),
          ...product.outputSpecs.map((s) => ({ "@type": "PropertyValue", name: s.label, value: s.value })),
        ],
      },
      breadcrumbJsonLd([
        { name: "Home", url: SITE_URL },
        { name: "Products", url: `${SITE_URL}/business/products` },
        { name: product.name, url },
      ]),
    ],
  };

  return (
    <>
      {schema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(schema) }} />}
      <ProductDetailClient />
    </>
  );
}
