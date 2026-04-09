import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided." }, { status: 400 });
    }

    const ext = file.name.split(".").pop()?.toLowerCase();
    const buffer = Buffer.from(await file.arrayBuffer());

    if (ext === "txt") {
      return NextResponse.json({ text: buffer.toString("utf-8") });
    }

    if (ext === "pdf") {
      const PDFParser = (await import("pdf2json")).default;
      const text = await new Promise<string>((resolve, reject) => {
        const parser = new PDFParser(null, true);
        parser.on("pdfParser_dataReady", (data: { Pages: Array<{ Texts: Array<{ R: Array<{ T: string }> }> }> }) => {
          const extracted = data.Pages.map((page) =>
            page.Texts.map((t) => decodeURIComponent(t.R.map((r) => r.T).join(""))).join(" ")
          ).join("\n");
          resolve(extracted);
        });
        parser.on("pdfParser_dataError", (err: Error | { parserError: Error }) => {
          const actual = (err as { parserError: Error }).parserError ?? err;
          reject(actual);
        });
        parser.parseBuffer(buffer);
      });
      return NextResponse.json({ text });
    }

    if (ext === "docx") {
      const mammoth = await import("mammoth");
      const result = await mammoth.extractRawText({ buffer });
      return NextResponse.json({ text: result.value });
    }

    return NextResponse.json({ error: "Unsupported file type." }, { status: 400 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Extraction failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
