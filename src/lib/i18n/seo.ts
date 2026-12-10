import type { Metadata } from "next";
import { localeConfig, localePath, publishedLocales, type PublishedLocale, type SupportedLocale } from "@/i18n/config";
import { siteConfig } from "@/constants/site-config";

export function localizedLanguageAlternates(path: string, localeList: readonly SupportedLocale[] = publishedLocales): Record<string, string> {
  const publicLocaleList = localeList.filter((item): item is PublishedLocale => (publishedLocales as readonly string[]).includes(item));
  return Object.fromEntries([
    ...publicLocaleList.map((item) => [localeConfig[item].hreflang, `${siteConfig.serviceBaseUrl}${localePath(item, path)}`] as const),
    ["x-default", `${siteConfig.serviceBaseUrl}${localePath("ko", path)}`] as const,
  ]);
}

export function localizedMetadata(locale: SupportedLocale, path: string, title: string, description: string, keywords?: readonly string[], localeList: readonly SupportedLocale[] = publishedLocales): Metadata {
  const publicLocaleList = localeList.filter((item): item is PublishedLocale => (publishedLocales as readonly string[]).includes(item));
  const languages = localizedLanguageAlternates(path, publicLocaleList);
  const localizedPath = localePath(locale, path);
  const canonical = `${siteConfig.serviceBaseUrl}${localizedPath}`;
  const alternateLocale = publicLocaleList.filter((item) => item !== locale).map((item) => localeConfig[item].ogLocale);
  return { title, description, ...(keywords ? { keywords: [...keywords] } : {}), alternates: { canonical, languages }, openGraph: { title, description, url: canonical, siteName: locale === "ko" ? siteConfig.name : "woori.today", locale: localeConfig[locale].ogLocale, alternateLocale, type: "website" }, twitter: { card: "summary", title, description } };
}
