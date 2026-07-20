import type { Resource } from "i18next";

import { assertValidLocaleMessages } from "./locale-validation";

export const DEFAULT_LOCALE = "zh-CN" as const;
export const FALLBACK_LOCALE = "en" as const;
export const ACTIVE_LOCALES = [FALLBACK_LOCALE, DEFAULT_LOCALE] as const;

const localeModules = import.meta.glob("./locales/*.json", {
  eager: true,
  import: "default",
}) as Record<string, unknown>;

const discoveredLocaleMessages = Object.fromEntries(
  Object.entries(localeModules).map(([path, messages]) => {
    const locale = path.match(/\/([A-Za-z0-9_-]+)\.json$/)?.[1];
    if (!locale) {
      throw new Error(`Invalid locale file path: ${path}`);
    }
    return [locale, messages];
  }),
);

// Paperclip currently ships many seed locale files, but only English and
// Simplified Chinese are maintained by this deployment. Keeping the active
// locale list explicit prevents half-translated seed locales from appearing in
// the language picker while preserving the upstream files for future work.
export const localeMessages = Object.fromEntries(
  ACTIVE_LOCALES.map((locale) => [locale, discoveredLocaleMessages[locale]]),
);

if (!(DEFAULT_LOCALE in localeMessages)) {
  throw new Error(`Missing default locale messages for ${DEFAULT_LOCALE}`);
}

for (const [locale, messages] of Object.entries(localeMessages)) {
  try {
    assertValidLocaleMessages(messages);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`Invalid ${locale} locale messages: ${message}`);
  }
}

export const supportedLocales = Object.keys(localeMessages);

export const i18nextResources: Resource = Object.fromEntries(
  Object.entries(localeMessages).map(([locale, messages]) => [locale, { translation: messages }]),
) as Resource;

export type SupportedLocale = (typeof ACTIVE_LOCALES)[number];
