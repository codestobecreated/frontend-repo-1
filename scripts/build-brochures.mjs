// Builds one brochure PDF per product plus a combined catalogue from app/business/products/catalogue.json:
//
//   npm run brochures            -> public/brochures/relux-<id>.pdf and relux-ev-chargers-catalogue.pdf
//
// The PDFs are committed, so the site build does not depend on this script. Rerun it whenever catalogue.json,
// the product photos or the logo change.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import PDFDocument from "pdfkit";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const catalogue = JSON.parse(fs.readFileSync(path.join(ROOT, "app/business/products/catalogue.json"), "utf8"));
const OUT_DIR = path.join(ROOT, "public/brochures");
const LOGO = path.join(ROOT, "public/assets/relux-electric-wordmark.png"); // the "Relux Electric" wordmark, from the printed brochure
const SITE = "https://reluxelectric.com";

// Arial carries the ≥ ≤ ° ± – characters the spec sheets use; Helvetica (pdfkit's built-in) does not.
const FONT_DIR = process.platform === "win32" ? "C:/Windows/Fonts" : "/usr/share/fonts/truetype/dejavu";
const FONTS = {
  regular: ["arial.ttf", "DejaVuSans.ttf"].map((f) => path.join(FONT_DIR, f)).find(fs.existsSync),
  bold: ["arialbd.ttf", "DejaVuSans-Bold.ttf"].map((f) => path.join(FONT_DIR, f)).find(fs.existsSync),
};
if (!FONTS.regular || !FONTS.bold) {
  console.error("Need Arial (Windows) or DejaVu Sans (Linux) to render the spec characters.");
  process.exit(1);
}

const GREEN = "#0f7a3d";
const GREEN_LIGHT = "#e8f5ec";
const ACCENT = "#00b14f";
const INK = "#111111";
const MUTED = "#555555";
const LINE = "#d9d9d9";

const PAGE = { w: 595.28, h: 841.89, margin: 40 };
const CONTENT_W = PAGE.w - PAGE.margin * 2;
const FOOTER_H = 58;
const BOTTOM = PAGE.h - PAGE.margin - FOOTER_H;

function newDoc(title) {
  const doc = new PDFDocument({ size: "A4", margin: PAGE.margin, info: { Title: title, Author: "Relux Electric", Subject: "EV charger specification" }, autoFirstPage: false, bufferPages: true });
  doc.registerFont("R", FONTS.regular);
  doc.registerFont("B", FONTS.bold);
  return doc;
}

function header(doc, label) {
  doc.rect(0, 0, PAGE.w, 70).fill(GREEN);
  // logo on a white tile
  doc.roundedRect(PAGE.margin, 11, 132, 48, 6).fill("#ffffff");
  doc.image(LOGO, PAGE.margin + 8, 15, { fit: [116, 40], align: "center", valign: "center" });
  doc.font("B").fontSize(10).fillColor("#ffffff").text(label.toUpperCase(), PAGE.margin + 140, 22, { width: CONTENT_W - 140, align: "right", characterSpacing: 1.5 });
  doc.font("R").fontSize(9).fillColor("#d7f0df").text("Make in India EV charging hardware", PAGE.margin + 140, 40, { width: CONTENT_W - 140, align: "right" });
  doc.fillColor(INK);
}

function footer(doc, product, pageNo, pageCount) {
  const c = catalogue.contact;
  const y = PAGE.h - PAGE.margin - FOOTER_H + 10;
  const rightW = 230;
  doc.moveTo(PAGE.margin, y).lineTo(PAGE.w - PAGE.margin, y).lineWidth(0.6).strokeColor(ACCENT).stroke();
  doc.font("B").fontSize(8).fillColor(INK).text("Relux Electric Private Limited", PAGE.margin, y + 7);
  doc.font("R").fontSize(7.5).fillColor(MUTED)
    .text(`${c.address}`, PAGE.margin, y + 18, { width: CONTENT_W - rightW - 10 })
    .text(`${c.phone}   |   ${c.email}   |   ${c.website}`, PAGE.margin, y + 29, { width: CONTENT_W - rightW - 10 });
  const orderUrl = product ? `${SITE}/business/products/${product.id}` : `${SITE}/business/products`;
  const rx = PAGE.w - PAGE.margin - rightW;
  doc.font("B").fontSize(7.5).fillColor(GREEN).text("ORDER / ENQUIRY", rx, y + 7, { width: rightW, align: "right" });
  doc.font("R").fontSize(7).fillColor(MUTED).text(orderUrl.replace("https://", ""), rx, y + 18, { width: rightW, align: "right", link: orderUrl, lineBreak: false });
  doc.text(`Page ${pageNo} of ${pageCount}`, rx, y + 29, { width: rightW, align: "right" });
  doc.fillColor(INK);
}

// Draws one product across as many pages as it needs; returns nothing. Pages are added through `addPage()`.
function drawProduct(doc, product, addPage) {
  addPage();
  const kind = product.kind === "ac" ? "AC CHARGER" : "DC FAST CHARGER";
  const imgPath = path.join(ROOT, "public", product.images[0]);
  const imgW = 165;
  const textW = CONTENT_W - imgW - 20;
  let y = 92;

  // Title block
  doc.font("B").fontSize(9).fillColor(ACCENT).text(`${product.power}  ·  ${kind}`, PAGE.margin, y, { characterSpacing: 1 });
  y += 16;
  doc.font("B").fontSize(26).fillColor(INK).text(product.name, PAGE.margin, y, { width: textW });
  y = doc.y + 2;
  doc.font("B").fontSize(11).fillColor(GREEN).text(product.subtitle, PAGE.margin, y, { width: textW });
  y = doc.y + 8;
  doc.font("R").fontSize(9.5).fillColor(INK).text(product.description, PAGE.margin, y, { width: textW, lineGap: 2 });
  y = doc.y + 12;

  // Key features
  doc.font("B").fontSize(10).fillColor(GREEN).text("KEY FEATURES", PAGE.margin, y, { characterSpacing: 1 });
  y = doc.y + 4;
  for (const f of product.features) {
    doc.circle(PAGE.margin + 4, y + 5, 2).fill(ACCENT);
    doc.font("R").fontSize(9).fillColor(INK).text(f, PAGE.margin + 14, y, { width: textW - 14, lineGap: 1.5 });
    y = doc.y + 3;
  }

  // Product image on the right, framed
  const imgX = PAGE.w - PAGE.margin - imgW;
  const imgTop = 92;
  const imgH = Math.max(250, Math.min(300, y - imgTop));
  doc.roundedRect(imgX, imgTop, imgW, imgH, 10).lineWidth(0.8).strokeColor(LINE).fillAndStroke("#fafafa", LINE);
  if (fs.existsSync(imgPath)) {
    doc.image(imgPath, imgX + 10, imgTop + 10, { fit: [imgW - 20, imgH - 20], align: "center", valign: "center" });
  }
  y = Math.max(y, imgTop + imgH) + 14;

  // Highlights grid
  const cols = 4;
  const gap = 8;
  const cellW = (CONTENT_W - gap * (cols - 1)) / cols;
  const cellH = 40;
  product.highlights.forEach((h, i) => {
    const cx = PAGE.margin + (i % cols) * (cellW + gap);
    const cy = y + Math.floor(i / cols) * (cellH + gap);
    doc.roundedRect(cx, cy, cellW, cellH, 6).fill(GREEN_LIGHT);
    doc.font("B").fontSize(11).fillColor(GREEN).text(h.label, cx, cy + 8, { width: cellW, align: "center" });
    doc.font("R").fontSize(7.5).fillColor(MUTED).text(h.sub, cx, cy + 24, { width: cellW, align: "center" });
  });
  y += Math.ceil(product.highlights.length / cols) * (cellH + gap) + 8;

  // Specification tables
  doc.font("B").fontSize(10).fillColor(GREEN).text("TECHNICAL SPECIFICATION", PAGE.margin, y, { characterSpacing: 1 });
  y = doc.y + 6;
  if (product.specSheetPending) {
    doc.font("R").fontSize(9).fillColor(MUTED).text("Summary specification. The detailed specification sheet for this model is shared on request.", PAGE.margin, y, { width: CONTENT_W });
    y = doc.y + 6;
  }
  const labelW = 170;
  const valueW = CONTENT_W - labelW - 16;
  for (const [title, rows] of Object.entries(product.specs)) {
    if (y + 40 > BOTTOM) { addPage(); y = 92; }
    doc.rect(PAGE.margin, y, CONTENT_W, 16).fill(GREEN);
    doc.font("B").fontSize(8.5).fillColor("#ffffff").text(title.toUpperCase(), PAGE.margin + 8, y + 4, { characterSpacing: 0.8 });
    y += 16;
    rows.forEach(([label, value], i) => {
      const h = Math.max(14, doc.font("R").fontSize(8.5).heightOfString(value, { width: valueW }) + 6);
      if (y + h > BOTTOM) {
        addPage(); y = 92;
        doc.rect(PAGE.margin, y, CONTENT_W, 16).fill(GREEN);
        doc.font("B").fontSize(8.5).fillColor("#ffffff").text(`${title.toUpperCase()} (CONTD.)`, PAGE.margin + 8, y + 4, { characterSpacing: 0.8 });
        y += 16;
      }
      if (i % 2 === 0) doc.rect(PAGE.margin, y, CONTENT_W, h).fill("#f6f6f6");
      doc.font("B").fontSize(8.5).fillColor(INK).text(label, PAGE.margin + 8, y + 3, { width: labelW });
      doc.font("R").fontSize(8.5).fillColor(INK).text(value, PAGE.margin + 8 + labelW, y + 3, { width: valueW });
      y += h;
    });
    doc.moveTo(PAGE.margin, y).lineTo(PAGE.w - PAGE.margin, y).lineWidth(0.4).strokeColor(LINE).stroke();
    y += 10;
  }

  // Closing note
  if (y + 46 > BOTTOM) { addPage(); y = 92; }
  doc.roundedRect(PAGE.margin, y, CONTENT_W, 40, 8).fill(GREEN_LIGHT);
  doc.font("B").fontSize(9.5).fillColor(GREEN).text("Order or ask for a quotation", PAGE.margin + 12, y + 8);
  doc.font("R").fontSize(8.5).fillColor(INK).text(
    `Prices on request. Call ${catalogue.contact.phone}, write to ${catalogue.contact.email}, or use the Order / Enquiry form at ${SITE.replace("https://", "")}/business/products/${product.id}. Specifications may change without notice.`,
    PAGE.margin + 12, y + 21, { width: CONTENT_W - 24 });
}

function build(products, file, title, headerLabel) {
  const doc = newDoc(title);
  const pages = []; // [product per page] for the footer pass
  let current = null;
  const addPage = () => { doc.addPage(); header(doc, headerLabel); pages.push(current); };
  for (const p of products) { current = p; drawProduct(doc, p, addPage); }
  // footers need the page count, so draw them last
  const range = doc.bufferedPageRange();
  for (let i = 0; i < range.count; i++) {
    doc.switchToPage(i);
    footer(doc, pages[i], i + 1, range.count);
  }
  return new Promise((resolve) => {
    const stream = fs.createWriteStream(file);
    doc.pipe(stream);
    doc.end();
    stream.on("finish", () => resolve(fs.statSync(file).size));
  });
}

fs.mkdirSync(OUT_DIR, { recursive: true });
for (const p of catalogue.products) {
  const file = path.join(OUT_DIR, `relux-${p.id}.pdf`);
  const size = await build([p], file, `${p.name} ${p.power} ${p.kind === "ac" ? "AC" : "DC fast"} charger - Relux Electric`, `${p.name} brochure`);
  console.log(`${path.relative(ROOT, file)}  ${(size / 1024).toFixed(0)} KB`);
}
const all = path.join(OUT_DIR, "relux-ev-chargers-catalogue.pdf");
const size = await build(catalogue.products, all, "Relux Electric EV chargers catalogue", "Product catalogue");
console.log(`${path.relative(ROOT, all)}  ${(size / 1024).toFixed(0)} KB (${catalogue.products.length} products)`);
