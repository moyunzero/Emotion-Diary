import { buildAsoPreviewEntries } from "@/services/asoPreviewSeed";

describe("asoPreviewSeed", () => {
  it("builds rich Chinese demo entries without engineering jargon", () => {
    const entries = buildAsoPreviewEntries(
      new Date("2026-12-17T12:00:00"),
      "zh-Hans",
    );
    expect(entries.length).toBeGreaterThanOrEqual(14);

    const blob = JSON.stringify(entries);
    expect(blob).not.toMatch(/Maestro|UAT|seed|retention/i);
    expect(blob).toMatch(/小满/);
    expect(blob).toMatch(/阿哲/);
    expect(blob).toMatch(/妈妈/);
    expect(blob).toMatch(/小林/);
    expect(entries.some((e) => e.people.includes("小满"))).toBe(true);
    expect(entries.some((e) => e.status === "resolved")).toBe(true);
    expect(entries.some((e) => e.status === "processing")).toBe(true);
    expect(entries.some((e) => e.status === "burned")).toBe(true);
    const people = new Set(entries.flatMap((e) => e.people));
    expect(people.size).toBeGreaterThanOrEqual(4);
  });

  it("builds rich English demo entries aligned with Chinese structure", () => {
    const zh = buildAsoPreviewEntries(new Date("2026-12-17T12:00:00"), "zh-Hans");
    const en = buildAsoPreviewEntries(new Date("2026-12-17T12:00:00"), "en-US");
    expect(en.length).toBe(zh.length);

    const blob = JSON.stringify(en);
    expect(blob).not.toMatch(/Maestro|UAT|seed|retention/i);
    expect(blob).toMatch(/Sam/);
    expect(blob).toMatch(/Alex/);
    expect(blob).toMatch(/Mom/);
    expect(blob).toMatch(/Jordan/);
    expect(en.some((e) => /[\u4e00-\u9fff]/.test(e.content))).toBe(false);
    expect(en.every((e) => e.content.length > 20)).toBe(true);
    expect(en.some((e) => e.status === "burned")).toBe(true);
  });
});
