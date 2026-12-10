import { describe, expect, it } from "vitest";
import sitemap, { createSitemapEntries } from "@/app/sitemap";
import { siteConfig } from "@/constants/site-config";
import { calculatorRegistry } from "@/data/calculators/registry";
import { calculatorSupportsLocale, localeConfig, localePath, locales, publishedLocales, supportedLocales, phaseOneTranslatedCalculatorSlugs, phaseTranslatedCalculatorSlugs, supportedLocalesForCalculator } from "@/i18n/config";

describe("calculator sitemap locale completeness", () => {
  it("includes only supported routes and links only supported hreflang alternates", () => {
    const entries = sitemap();
    const urls = entries.map(({ url }) => url);
    const published = calculatorRegistry.filter(({ isPublished }) => isPublished);
    const expectedDetailCount = published.reduce((count, { slug }) => count + publishedLocales.filter((locale) => supportedLocalesForCalculator(slug).includes(locale)).length, 0);
    expect(entries).toHaveLength(expectedDetailCount + publishedLocales.length);
    expect(new Set(urls).size).toBe(urls.length);
    for (const locale of publishedLocales) expect(urls).toContain(`${siteConfig.url}${localePath(locale, "/calculators")}`);

    for (const { slug, isPublished } of published) {
      if (!isPublished) continue;
      const supported = publishedLocales.filter((locale) => supportedLocalesForCalculator(slug).includes(locale));
      const rows = entries.filter(({ url }) => url.endsWith(`/calculators/${slug}`));
      expect(rows).toHaveLength(supported.length);
      for (const locale of supportedLocales) expect(urls.includes(`${siteConfig.url}${localePath(locale, `/calculators/${slug}`)}`)).toBe(publishedLocales.includes(locale as typeof publishedLocales[number]) && calculatorSupportsLocale(slug, locale));
      const alternates = rows[0]?.alternates?.languages ?? {};
      expect(Object.keys(alternates).sort()).toEqual([...supported.map((locale) => localeConfig[locale].hreflang), "x-default"].sort());
      const alternateMap = alternates as Record<string, string>;
      for (const locale of supported) expect(alternateMap[localeConfig[locale].hreflang]).toBe(`${siteConfig.url}${localePath(locale, `/calculators/${slug}`)}`);
      expect(alternateMap["x-default"]).toBe(`${siteConfig.url}/ko/calculators/${slug}`);
    }
    expect(supportedLocalesForCalculator("median")).toEqual([...locales, "ru", "tr", "pl", "fil", "bn", "uk", "ms", "sv", "cs", "ro", "el"]);
    expect(supportedLocalesForCalculator("age")).toEqual([...locales, "ru", "tr", "pl", "fil", "bn", "uk", "ms", "sv", "cs", "ro", "el"]);
    expect(supportedLocalesForCalculator("fraction")).toEqual([...locales, "ru", "tr", "pl", "fil", "bn", "uk", "ms", "sv", "cs", "ro", "el"]);
    expect(supportedLocalesForCalculator("stock-average-price")).toEqual([...locales, "ru", "tr", "pl", "fil", "bn", "uk", "ms", "sv", "cs", "ro", "el"]);
    expect(supportedLocalesForCalculator("aspect-ratio")).toEqual([...locales, "ru", "tr", "pl", "fil", "bn", "uk", "ms", "sv", "cs", "ro", "el"]);
    expect(supportedLocalesForCalculator("fire-retirement-calculator")).toEqual([...locales, "ru", "tr", "pl", "fil", "bn", "uk", "ms", "sv", "cs", "ro", "el"]);
    expect(urls).not.toContain(`${siteConfig.url}/es/calculators`);
    expect(urls).not.toContain(`${siteConfig.url}/es/calculators/median`);
    expect(urls).not.toContain(`${siteConfig.url}/ru/calculators/ratio`);
    expect(urls).not.toContain(`${siteConfig.url}/pt-br/calculators/fraction`);
    expect(urls).not.toContain(`${siteConfig.url}/zh-tw/calculators/fraction`);
    expect(urls.every((url) => url.startsWith("https://www.woori.today/"))).toBe(true);
  });

  it("excludes unpublished and unsupported calculator URLs", () => {
    const calculator = calculatorRegistry[0]!;
    const entries = createSitemapEntries([...calculatorRegistry, { ...calculator, id: "unpublished-test", slug: "unpublished-test", isPublished: false }, { ...calculator, id: "unsupported-test", slug: "unsupported-test", isPublished: true }]);
    expect(entries.some(({ url }) => url.includes("unpublished-test"))).toBe(false);
    expect(entries.some(({ url }) => url.includes("unsupported-test"))).toBe(false);
  });

  it("has all published calculator translations for each added locale", () => {
    const urls = sitemap().map(({ url }) => url);
    expect(phaseOneTranslatedCalculatorSlugs).toHaveLength(10);
    expect(phaseTranslatedCalculatorSlugs).toHaveLength(calculatorRegistry.length);
    for (const locale of supportedLocales) {
      for (const slug of phaseTranslatedCalculatorSlugs) {
        expect(calculatorSupportsLocale(slug, locale)).toBe(true);
        expect(urls.includes(`${siteConfig.url}${localePath(locale, `/calculators/${slug}`)}`)).toBe(publishedLocales.includes(locale as typeof publishedLocales[number]));
      }
    }
  });
});
