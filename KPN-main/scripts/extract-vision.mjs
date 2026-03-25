import { readFileSync, writeFileSync, mkdirSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import { GoogleAIFileManager } from "@google/generative-ai/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");

const API_KEY = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
const TOTAL_PAGES = 163;
const BATCH_SIZE = 20; // pages per request

async function extractVision() {
  const pdfPath = join(root, "data", "presentation.pdf");
  const outputPath = join(root, "src", "data", "slides.json");

  // Upload PDF to Gemini Files API
  console.log("Uploading PDF to Gemini...");
  const fileManager = new GoogleAIFileManager(API_KEY);
  const upload = await fileManager.uploadFile(pdfPath, {
    mimeType: "application/pdf",
    displayName: "KPN Sparrow Deck",
  });
  console.log(`Uploaded: ${upload.file.uri}`);

  const genAI = new GoogleGenerativeAI(API_KEY);
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

  const allSlides = [];

  // Process in batches to avoid timeouts
  for (let start = 1; start <= TOTAL_PAGES; start += BATCH_SIZE) {
    const end = Math.min(start + BATCH_SIZE - 1, TOTAL_PAGES);
    console.log(`Extracting pages ${start}–${end}...`);

    const prompt = `Extract ALL visible text from pages ${start} to ${end} of this PDF, including text inside images, charts, tables, and diagrams.

For each page, output exactly in this format:
PAGE ${start}: [all text content on this page]
PAGE ${start + 1}: [all text content on this page]
...and so on until PAGE ${end}.

Include every word visible on each page. If a page has no text or is blank, write: PAGE [n]: (visual slide)`;

    const result = await model.generateContent([
      { fileData: { fileUri: upload.file.uri, mimeType: "application/pdf" } },
      prompt,
    ]);

    const text = result.response.text();

    // Parse "PAGE N: content" from response
    for (let page = start; page <= end; page++) {
      const regex = new RegExp(
        `PAGE ${page}:\\s*([\\s\\S]*?)(?=PAGE ${page + 1}:|$)`,
        "i"
      );
      const match = text.match(regex);
      allSlides.push({
        slideNumber: page,
        content: match ? match[1].trim() : "(no content extracted)",
      });
    }

    // Small delay between batches
    if (end < TOTAL_PAGES) await new Promise((r) => setTimeout(r, 1000));
  }

  mkdirSync(dirname(outputPath), { recursive: true });
  writeFileSync(outputPath, JSON.stringify({ slides: allSlides }, null, 2), "utf-8");

  const totalChars = allSlides.reduce((s, p) => s + p.content.length, 0);
  console.log(`\nDone! ${allSlides.length} slides`);
  console.log(`Total: ${totalChars.toLocaleString()} chars (~${Math.round(totalChars / 4).toLocaleString()} tokens)`);
  console.log(`\n--- Slide 26 preview ---`);
  console.log(allSlides[25]?.content.slice(0, 300));

  // Clean up uploaded file
  await fileManager.deleteFile(upload.file.name);
  console.log("\nCleaned up uploaded file.");
}

extractVision().catch((err) => {
  console.error("Extraction failed:", err.message);
  process.exit(1);
});
