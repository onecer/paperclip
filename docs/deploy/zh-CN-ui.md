# Simplified Chinese UI patch

This branch carries the maintainable Simplified Chinese UI patch for Paperclip.
It is based on the exact upstream release tag used by the dev environment.

## Design

- `ui/src/i18n/locales/en.json` is the source-language reference.
- `ui/src/i18n/locales/zh-CN.json` mirrors every active key.
- `ui/src/i18n/index.ts` resolves and persists the browser preference under
  `paperclip.locale`; Simplified Chinese is the default and English is the
  fallback.
- `ACTIVE_LOCALES` in `ui/src/i18n/locales.ts` deliberately exposes only the
  complete `en` and `zh-CN` resources. Incomplete upstream seed locales are not
  shipped in the selector until they pass the same validation.
- The language selector lives in the account menu. It updates the current page
  without a reload and also synchronizes the document `lang` attribute.

## Validation and build

```sh
corepack pnpm install --frozen-lockfile
corepack pnpm --filter @paperclipai/ui typecheck
cd ui && corepack pnpm exec vitest run src/i18n/locale-validation.test.ts
cd .. && corepack pnpm --filter @paperclipai/ui build
```

The locale validation test checks key parity, interpolation placeholders,
unsafe payloads, and translation-length limits.

## Dev deployment

Run `scripts/deploy-zh-ui.sh`. The script builds locally, uploads into a staging
directory, validates the staged `index.html`, and swaps only the packaged
server's `ui-dist` directory. The prior UI is moved to a timestamped backup
under `~/.local/share/paperclip/backups/` for rollback.

After an upstream Paperclip upgrade, rebase this branch onto the new tag,
resolve UI string changes in both active locale files, rerun validation and
typecheck, then deploy again.
