import type { Metadata } from "next";
import ProductDetailClient from "./ProductDetailClient";
import { SITE_URL } from "@/app/ui/baceurl";
import { OG_IMAGE_URL, ORG_ID, breadcrumbJsonLd, jsonLdHtml, fitTitle, fitDescription } from "@/app/ui/seo";
import { detailedProducts, isAcProduct } from "../productData";

export async function generateStaticParams() {
  return Object.keys(detailedProducts).map((id) => ({ id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const product = detailedProducts[id];
  const canonical = `${SITE_URL}/business/products/${id}`;
  const name = product?.name ?? id.toUpperCase().replace(/-/g, " ");
  const kind = product && isAcProduct(product) ? "AC EV Charger" : "DC Fast EV Charger";
  // "HYBRID CHARGER 10 kW" already carries its power; the others ("LAX 60") do not.
  const power = product && !product.name.includes(product.power) ? product.power : "";
  const title = fitTitle(`${name} ${power} ${kind} | Relux Electric`.replace(/\s+/g, " "));
  const description = product
    ? fitDescription(`${product.subtitle} by Relux Electric. ${product.description}`)
    : `Specifications of the ${name} EV charger by Relux Electric.`;

  return {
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
  const power = product && !product.name.includes(product.power) ? product.power : "";

  // Product schema from the spec sheet only: no price, rating or availability claims.
  const schema = product && {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        "@id": `${url}#product`,
        name: `${product.name} ${power} ${isAcProduct(product) ? "AC" : "DC"} EV charger`.replace(/\s+/g, " "),
        description: `${product.subtitle}. ${product.description}`,
        url,
        image: product.images.length ? product.images.map((i) => `${SITE_URL}${i}`) : [OG_IMAGE_URL],
        brand: { "@type": "Brand", name: "Relux Electric" },
        manufacturer: { "@id": ORG_ID },
        category: isAcProduct(product) ? "AC electric vehicle charger" : "DC fast electric vehicle charger",
        additionalProperty: product.specs.flatMap((section) =>
          section.rows.map((row) => ({ "@type": "PropertyValue", name: `${section.title}: ${row.label}`, value: row.value })),
        ),
        subjectOf: { "@type": "DigitalDocument", name: `${product.name} brochure (PDF)`, url: `${SITE_URL}${product.brochure}`, encodingFormat: "application/pdf" },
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
