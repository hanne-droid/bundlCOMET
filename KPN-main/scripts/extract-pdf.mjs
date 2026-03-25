import { readFileSync, writeFileSync, mkdirSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");

async function extractPdf() {
  const pdfPath = join(root, "data", "presentation.pdf");
  const outputPath = join(root, "src", "data", "slides.json");

  console.log(`Reading PDF from: ${pdfPath}`);

  const pdfParse = (await import("pdf-parse")).default;
  const buffer = readFileSync(pdfPath);

  // Collect text per page using the pagerender callback
  const pageTexts = [];

  await pdfParse(buffer, {
    pagerender: function (pageData) {
      return pageData.getTextContent().then(function (textContent) {
        const text = textContent.items
          .map((item) => item.str)
          .join(" ")
          .replace(/\s+/g, " ")
          .trim();
        pageTexts.push(text);
        return text;
      });
    },
  });

  console.log(`Extracted ${pageTexts.length} pages`);

  // Keep ALL pages so slide numbers always match the PDF exactly
  const slides = pageTexts.map((content, index) => ({
    slideNumber: index + 1,
    content: content || "(no text — visual slide)",
  }));

  console.log(`Total slides: ${slides.length}`);

  mkdirSync(dirname(outputPath), { recursive: true });
  writeFileSync(outputPath, JSON.stringify({ slides }, null, 2), "utf-8");

  const totalChars = slides.reduce((sum, s) => sum + s.content.length, 0);
  console.log(`Written to: ${outputPath}`);
  console.log(`Total content: ${totalChars.toLocaleString()} chars (~${Math.round(totalChars / 4).toLocaleString()} tokens)`);

  // Preview first 3 slides
  for (const slide of slides.slice(0, 3)) {
    console.log(`\n--- Slide ${slide.slideNumber} ---`);
    console.log(slide.content.slice(0, 200) + (slide.content.length > 200 ? "…" : ""));
  }
}

extractPdf().catch((err) => {
  console.error("Extraction failed:", err);
  process.exit(1);
});
