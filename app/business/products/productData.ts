// Static product catalogue: the single source for the listing, the detail pages, their Product JSON-LD, the sitemap
// and the brochure PDFs (scripts/build-brochures.mjs reads the same catalogue.json). Values come from the printed
// spec sheets; there are no prices, ratings or stock claims.
import catalogue from "./catalogue.json";

export interface SpecRow {
  label: string;
  value: string;
}

export interface SpecSection {
  title: string;
  rows: SpecRow[];
}

export interface ProductDetail {
  id: string;
  name: string;
  family: string;
  power: string;
  kind: "dc" | "ac";
  subtitle: string;
  description: string;
  images: string[];
  imageAlt: string;
  isBestSeller: boolean;
  /** The printed spec sheet is not available yet: the page says so and the brochure carries the summary only. */
  specSheetPending: boolean;
  highlights: { label: string; sub: string }[];
  features: string[];
  specs: SpecSection[];
  /** Site-relative path of the downloadable brochure PDF. */
  brochure: string;
  /** Transparent PNG of the product for the dark hero; absent when the photo could not be cut out cleanly. */
  heroCutout?: string;
}

interface RawProduct {
  id: string;
  name: string;
  family: string;
  power: string;
  kind: string;
  subtitle: string;
  description: string;
  images: string[];
  imageAlt: string;
  isBestSeller?: boolean;
  specSheetPending?: boolean;
  highlights: { label: string; sub: string }[];
  features: string[];
  specs: Record<string, string[][]>;
  heroCutout?: string;
}

export const CONTACT = catalogue.contact;

export const CATALOGUE_PDF = "/brochures/relux-ev-chargers-catalogue.pdf";

function toDetail(raw: RawProduct): ProductDetail {
  return {
    id: raw.id,
    name: raw.name,
    family: raw.family,
    power: raw.power,
    kind: raw.kind === "ac" ? "ac" : "dc",
    subtitle: raw.subtitle,
    description: raw.description,
    images: raw.images,
    imageAlt: raw.imageAlt,
    isBestSeller: raw.isBestSeller === true,
    specSheetPending: raw.specSheetPending === true,
    highlights: raw.highlights,
    features: raw.features,
    specs: Object.entries(raw.specs).map(([title, rows]) => ({
      title,
      rows: rows.map(([label, value]) => ({ label, value: value ?? "" })),
    })),
    brochure: `/brochures/relux-${raw.id}.pdf`,
    heroCutout: raw.heroCutout,
  };
}

export const products: ProductDetail[] = (catalogue.products as unknown as RawProduct[]).map(toDetail);

export const detailedProducts: Record<string, ProductDetail> = Object.fromEntries(products.map((p) => [p.id, p]));

export const isAcProduct = (p: Pick<ProductDetail, "kind">) => p.kind === "ac";
