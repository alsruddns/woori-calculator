import { describe, expect, it } from "vitest";
import { generateMetadata } from "./page";

describe("Korean calculator detail metadata", () => {
  it("lists every published alternate locale for the percentage calculator", async () => {
    const metadata = await generateMetadata({ params: Promise.resolve({ slug: "percentage" }) });
    const languages = metadata.alternates?.languages;

    expect(metadata.alternates?.canonical).toBe("https://www.woori.today/ko/calculators/percentage");
    expect(languages).toMatchObject({
      ko: "https://www.woori.today/ko/calculators/percentage",
      en: "https://www.woori.today/en/calculators/percentage",
      zh: "https://www.woori.today/zh/calculators/percentage",
      ja: "https://www.woori.today/ja/calculators/percentage",
      th: "https://www.woori.today/th/calculators/percentage",
      "x-default": "https://www.woori.today/ko/calculators/percentage",
    });
    expect(Object.keys(languages ?? {})).toHaveLength(6);
  });
});
