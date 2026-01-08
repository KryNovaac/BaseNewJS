// app/[locale]/page.tsx  ← SERVER COMPONENT TEST

import { getTranslations } from "next-intl/server";



export default async function LandingPage() {
  const t = await getTranslations('Landing');
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24 text-center">
      <h1 className="text-4xl font-bold mb-4">{t('title')} hi</h1>
      <p className="text-xl">{t('subtitle')}</p>
      <div className="mt-8 space-x-4">
        <button className="px-4 py-2 bg-violet-600 rounded">{t('ctaLogin')}</button>
        <button className="px-4 py-2 bg-indigo-600 rounded">{t('ctaRegister')}</button>
      </div>
    </main>
  );
}