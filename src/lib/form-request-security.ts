import { NextResponse } from "next/server";

const MAX_BODY_BYTES = 10 * 1024;

type TextResult =
  | { ok: true; data: string }
  | { ok: false; response: NextResponse };

export async function readLimitedText(
  request: Request
): Promise<TextResult> {
  const tooLarge = (): TextResult => ({
    ok: false,
    response: NextResponse.json(
      { error: "Request body exceeds 10 KB limit" },
      { status: 413 }
    ),
  });

  const invalid = (): TextResult => ({
    ok: false,
    response: NextResponse.json(
      { error: "Invalid request body" },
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

    return { ok: true, data: text };
  } catch {
    return invalid();
  } finally {
    reader.releaseLock();
  }
}
