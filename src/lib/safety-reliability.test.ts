import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { rateLimiter } from "./rate-limit";
import { POST as assistantPost } from "@/app/api/assistant/route";
import { POST as letterPost } from "@/app/api/letter/explain/route";
import { POST as sttPost } from "@/app/api/speech/stt/route";

function makeJsonRequest(url: string, body: unknown, ip = "10.0.0.1") {
  return new NextRequest(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-forwarded-for": ip,
    },
    body: JSON.stringify(body),
  });
}

describe("API Safety, Rate Limiting, Input Limits & Fallbacks", () => {
  beforeEach(() => {
    rateLimiter.reset();
    vi.unstubAllEnvs();
  });

  it("blocks the 21st request when rate limit is 20/min and returns Retry-After", async () => {
    const ip = "192.168.1.50";
    for (let i = 0; i < 20; i++) {
      const res = await assistantPost(
        makeJsonRequest(
          "http://localhost/api/assistant",
          { mode: "intake", text: "I am 64 years old widow", language: "en" },
          ip
        )
      );
      expect(res.status).toBe(200);
    }

    const blocked = await assistantPost(
      makeJsonRequest(
        "http://localhost/api/assistant",
        { mode: "intake", text: "I am 64 years old widow", language: "hi" },
        ip
      )
    );
    expect(blocked.status).toBe(429);
    expect(Number(blocked.headers.get("Retry-After"))).toBeGreaterThanOrEqual(1);
    const data = await blocked.json();
    expect(data.messages.en).toBeTruthy();
    expect(data.messages.hi).toBeTruthy();
    expect(data.messages.mr).toBeTruthy();
  });

  it("rejects oversized text (>1000 chars) with HTTP 400", async () => {
    const oversizedText = "a".repeat(1001);
    const res = await assistantPost(
      makeJsonRequest("http://localhost/api/assistant", {
        mode: "qa",
        text: oversizedText,
        language: "hi",
      })
    );
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toContain("1000");
  });

  it("rejects unsupported image mimeType and >4MB images on /api/letter/explain", async () => {
    const badTypeRes = await letterPost(
      makeJsonRequest("http://localhost/api/letter/explain", {
        imageBase64: Buffer.from("fake").toString("base64"),
        mimeType: "image/gif",
        language: "en",
      })
    );
    expect(badTypeRes.status).toBe(400);

    const oversizedBase64 = Buffer.alloc(4 * 1024 * 1024 + 100).toString(
      "base64"
    );
    const tooBigRes = await letterPost(
      makeJsonRequest("http://localhost/api/letter/explain", {
        imageBase64: oversizedBase64,
        mimeType: "image/png",
        language: "mr",
      })
    );
    expect(tooBigRes.status).toBe(400);
  });

  it("rejects oversized audio (>5MB) on /api/speech/stt", async () => {
    const form = new FormData();
    const bigBlob = new File([new Uint8Array(5 * 1024 * 1024 + 10)], "big.webm", {
      type: "audio/webm",
    });
    form.append("file", bigBlob);
    form.append("language", "en");

    const req = new NextRequest("http://localhost/api/speech/stt", {
      method: "POST",
      headers: { "x-forwarded-for": "10.0.0.2" },
      body: form,
    });
    const res = await sttPost(req);
    expect(res.status).toBe(400);
  });

  it("returns deterministic fallback when GEMINI_API_KEY is missing", async () => {
    vi.stubEnv("GEMINI_API_KEY", "");
    const res = await assistantPost(
      makeJsonRequest("http://localhost/api/assistant", {
        mode: "intake",
        text: "I am a 64 year old widow farmer in Maharashtra",
        language: "en",
      })
    );
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.fallback).toBe(true);
    expect(data.fallbackNotice).toContain("AI service is busy");
    expect(data.extracted.age).toBe(64);
    expect(data.extracted.maritalStatus).toBe("widowed");
  });
});
