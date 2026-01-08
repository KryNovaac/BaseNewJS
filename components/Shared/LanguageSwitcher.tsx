"use client";

import { usePathname, useRouter } from "next/navigation";
import { CheckIcon, Globe } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { routing } from "@/i18n/routing";

const locales = routing.locales as readonly string[]; // ['en', 'id', 'es', ...]
type Locale = (typeof locales)[number];

// Optional: nama bahasa yang lebih user-friendly
const localeNames: Record<Locale, string> = {
  en: "English",
  id: "Bahasa Indonesia",
  es: "Español",
  fr: "Français",
  de: "Deutsch",
  zh: "中文",
  ja: "日本語",
  ko: "한국어",
  // tambahkan sesuai kebutuhan
};

export function LocaleSwitcher() {
  const router = useRouter();
  const pathname = usePathname();

  // Ambil locale saat ini dari pathname (misal /en/about → "en")
  const currentLocale = pathname.split("/")[1] || routing.defaultLocale;

  const switchLocale = (newLocale: string) => {
    const segments = pathname.split("/");
    segments[1] = newLocale; // ganti locale di posisi index 1
    const newPath = segments.join("/");

    // Gunakan replace agar tidak nambah history
    router.replace(newPath);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground transition-colors">
        <Globe className="h-4 w-4" />
        <span className="uppercase">{currentLocale}</span>
        {/* Optional: chevron kecil kalau mau */}
        {/* <ChevronDown className="h-3 w-3 opacity-50" /> */}
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-40">
        {locales.map((locale) => (
          <DropdownMenuItem
            key={locale}
            onClick={() => switchLocale(locale)}
            className="cursor-pointer justify-between"
          >
            <span>{localeNames[locale as Locale] || locale.toUpperCase()}</span>
            {locale === currentLocale && (
              <CheckIcon className="h-4 w-4 text-primary" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}