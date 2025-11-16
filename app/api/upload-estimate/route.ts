// app/api/upload-estimate/route.ts
import { NextResponse } from "next/server";
import Busboy from "busboy";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  return new Promise(async (resolve) => {
    try {
      const APPS_SCRIPT_URL = process.env.APPS_SCRIPT_URL;
      const APPS_SCRIPT_API_KEY = process.env.APPS_SCRIPT_API_KEY;

      if (!APPS_SCRIPT_URL || !APPS_SCRIPT_API_KEY) {
        return resolve(
          NextResponse.json(
            { success: false, error: "Missing environment variables" },
            { status: 500 }
          )
        );
      }

      const headers = Object.fromEntries(req.headers.entries());
      const busboy = Busboy({ headers });

      let fileBuffer: Buffer | null = null;
      const fields: Record<string, string> = {};

      busboy.on("file", (fieldname, file, filename) => {
        if (fieldname === "estimatePDF") {
          // Use a neutral any[] for chunks so TS doesn't complain about Buffer vs Uint8Array signatures.
          const chunks: any[] = [];
          file.on("data", (chunk) => {
            // chunk here is a Buffer (Node runtime), push as-is
            chunks.push(chunk);
          });
          file.on("end", () => {
            // Convert to Buffer[] explicitly for concat to satisfy typings at compile-time.
            // At runtime chunks are already Buffers so this is cheap.
            const buffers:any = chunks as Buffer[];
            fileBuffer = Buffer.concat(buffers);
          });
        }
      });

      busboy.on("field", (name, value) => {
        fields[name] = value;
      });

      busboy.on("finish", async () => {
        if (!fileBuffer) {
          return resolve(
            NextResponse.json(
              { success: false, error: "estimatePDF not received" },
              { status: 400 }
            )
          );
        }

        const base64 = fileBuffer.toString("base64");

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
          fileName: fields.fileName || "estimate.pdf",
          fileMime: "application/pdf",
          fileBase64: base64,
        };

        const response = await fetch(APPS_SCRIPT_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        const text = await response.text();
        let json;
        try {
          json = JSON.parse(text);
        } catch {
          json = { raw: text };
        }

        return resolve(NextResponse.json(json, { status: response.status }));
      });

      // Feed the request body stream to busboy
      const reader = (req.body as any).getReader();
      let done = false;

      while (!done) {
        const { value, done: readerDone } = await reader.read();
        done = readerDone;
        if (value) busboy.write(Buffer.from(value));
      }

      busboy.end();
    } catch (err: any) {
      return resolve(
        NextResponse.json(
          { success: false, error: err.message || "Server error" },
          { status: 500 }
        )
      );
    }
  });
}
