import { describe, expect, it } from "vitest";
import { STRINGS } from "./strings";

describe("i18n Central Dictionary Completeness", () => {
  it("every key has non-empty en, hi, and mr translations", () => {
    const entries = Object.entries(STRINGS);
    expect(entries.length).toBeGreaterThan(0);

    for (const [key, value] of entries) {
      expect(typeof value.en, `${key}.en must be string`).toBe("string");
      expect(typeof value.hi, `${key}.hi must be string`).toBe("string");
      expect(typeof value.mr, `${key}.mr must be string`).toBe("string");

      expect(value.en.trim().length, `${key}.en must not be empty`).toBeGreaterThan(0);
      expect(value.hi.trim().length, `${key}.hi must not be empty`).toBeGreaterThan(0);
      expect(value.mr.trim().length, `${key}.mr must not be empty`).toBeGreaterThan(0);
    }
  });

  it("hi and mr translations differ from en (no untranslated English placeholders)", () => {
    for (const [key, value] of Object.entries(STRINGS)) {
      expect(
        value.hi.trim(),
        `${key}.hi should be translated into Hindi, not identical to en`
      ).not.toBe(value.en.trim());

      expect(
        value.mr.trim(),
        `${key}.mr should be translated into Marathi, not identical to en`
      ).not.toBe(value.en.trim());
    }
  });
});
