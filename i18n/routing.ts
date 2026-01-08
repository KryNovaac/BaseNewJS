// i18n/routing.ts → TETAP
import { defineRouting } from 'next-intl/routing';
export const routing = defineRouting({
  locales: ['en', 'id','es'],
  defaultLocale: 'en',
  localePrefix: 'always',
});