import { NextResponse } from "next/server";

const MAX_BODY_BYTES = 10 * 1024;

type JsonResult =
  | { ok: true; data: unknown }
  | { ok: false; response: NextResponse };

export async function readLimitedJson(
  request: Request,
  invalidMessage = "Invalid JSON"
): Promise<JsonResult> {
  const tooLarge = (): JsonResult => ({
    ok: false,
    response: NextResponse.json(
      { error: "Request body exceeds 10 KB limit" },
      { status: 413 }
    ),
  });

  const invalid = (): JsonResult => ({
    ok: false,
    response: NextResponse.json(
      { error: invalidMessage },
      { status: 400 }
    ),
  });

  const declaredSize = request.headers.get("content-length");

  if (
    declaredSize !== null &&
    Number(declaredSize) > MAX_BODY_BYTES
  ) {
    return tooLarge();
  }

  if (!request.body) {
    return invalid();
  }

  const reader = request.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });

  let total = 0;
  let text = "";

  try {
    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      total += value.byteLength;

      if (total > MAX_BODY_BYTES) {
        await reader.cancel().catch(() => {});
        return tooLarge();
      }

      text += decoder.decode(value, { stream: true });
    }

    text += decoder.decode();

    const data: unknown = JSON.parse(text);

    return { ok: true, data };
  } catch {
    return invalid();
  } finally {
    reader.releaseLock();
  }
}
