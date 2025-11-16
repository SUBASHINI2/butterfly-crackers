// app/api/upload-estimate/route.ts
import { NextResponse } from "next/server";
import Busboy from "busboy";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST handler
 * - returns Promise<Response> so Next's typing is satisfied
 * - expects multipart/form-data with a file field "estimatePDF"
 * - forwards the file (base64) plus fields to your Apps Script URL
 */
export async function POST(req: any): Promise<Response> {
  // Wrap handler in a typed Promise<Response>
  return new Promise<Response>(async (resolve) => {
    try {
      const APPS_SCRIPT_URL = process.env.APPS_SCRIPT_URL;
      const APPS_SCRIPT_API_KEY = process.env.APPS_SCRIPT_API_KEY;

      if (!APPS_SCRIPT_URL || !APPS_SCRIPT_API_KEY) {
        return resolve(
          NextResponse.json({ success: false, error: "Missing environment variables" }, { status: 500 })
        );
      }

      // Convert headers iterator -> plain object for Busboy
      const headersObj: Record<string, string> = {};
      for (const [k, v] of req.headers.entries()) headersObj[k] = String(v);

      const busboy = Busboy({ headers: headersObj });

      let fileBuffer: Buffer | null = null;
      const fields: Record<string, string> = {};

      busboy.on("file", (fieldname:any, fileStream:any, filename:any, encoding:any, mime:any) => {
        if (fieldname === "estimatePDF") {
          const chunks: any = [];
          fileStream.on("data", (chunk:any) => {
            // chunk is Uint8Array in Node 18+, cast to Buffer for concat safety
            chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
          });
          fileStream.on("end", () => {
            try {
              fileBuffer = Buffer.concat(chunks);
            } catch (err) {
              // if concat fails, leave fileBuffer null and let finish() handle error
              fileBuffer = null;
            }
          });
        } else {
          // consume other file streams so busboy doesn't hang
          fileStream.on("data", () => {});
        }
      });

      busboy.on("field", (name, val) => {
        fields[name] = val;
      });

      busboy.on("error", (err) => {
        // resolve with an error response
        resolve(NextResponse.json({ success: false, error: String(err) }, { status: 500 }));
      });

      busboy.on("finish", async () => {
        try {
          if (!fileBuffer) {
            return resolve(NextResponse.json({ success: false, error: "estimatePDF not received" }, { status: 400 }));
          }

          // convert file to base64
          const base64 = fileBuffer.toString("base64");

          // Build payload to send to Apps Script
          const payload = {
            apiKey: APPS_SCRIPT_API_KEY,
            name: fields.name || "",
            email: fields.email || "",
            phone: fields.phone || "",
            alternate: fields.alternate || "",
            address: fields.address || "",
            district: fields.district || "",
            pinCode: fields.pinCode || "",
            orderValue: fields.orderValue || "",
            fileName: fields.fileName || filenameOrDefault(fields.fileName),
            fileMime: fields.fileMime || "application/pdf",
            fileBase64: base64,
          };

          // Forward to Apps Script
          const response = await fetch(APPS_SCRIPT_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });

          const text = await response.text();
          let json;
          try {
            json = text ? JSON.parse(text) : null;
          } catch {
            json = { raw: text };
          }

          return resolve(NextResponse.json(json, { status: response.status }));
        } catch (err: any) {
          return resolve(NextResponse.json({ success: false, error: err?.message || String(err) }, { status: 500 }));
        }
      });

      // Pipe request body stream to busboy
      const reader = (req.body as any)?.getReader?.();
      if (!reader) {
        // In Node runtime with Next, req.body may be a ReadableStream; if missing, error out
        return resolve(NextResponse.json({ success: false, error: "Request body is not a stream" }, { status: 400 }));
      }

      let done = false;
      while (!done) {
        const { value, done: readerDone } = await reader.read();
        done = readerDone;
        if (value) {
          // value is a Uint8Array chunk
          busboy.write(Buffer.from(value));
        }
      }

      busboy.end();
    } catch (err: any) {
      return resolve(NextResponse.json({ success: false, error: err?.message || String(err) }, { status: 500 }));
    }
  });
}

/** helper to provide default filename if not provided */
function filenameOrDefault(fn?: string) {
  if (fn && String(fn).trim() !== "") return String(fn);
  return `estimate_${Date.now()}.pdf`;
}
