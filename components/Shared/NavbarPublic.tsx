'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { LocaleSwitcher } from './LanguageSwitcher';
import { ThemeToggle } from './themeToggle';
import { useTranslations } from 'next-intl';
import { useSession, signOut } from 'next-auth/react';
import { User, LogOut, Crown, Menu } from 'lucide-react';
import { motion } from 'framer-motion';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import {
  Dialog,
  DialogContent,
  DialogTrigger,
  DialogTitle // Penting untuk aksesibilitas
} from "@/components/ui/dialog";
import AuthModalContent from '@/components/auth/AuthModalContent'; // Import komponen baru

// Visually Hidden untuk Accessibility Dialog Title (Jika pakai Shadcn terbaru)
import { VisuallyHidden } from '@radix-ui/react-visually-hidden'; 

export function NavbarPublic() {
  const t = useTranslations('Navbar');
  const { data: session, status } = useSession();
  const isLoading = status === "loading";

  const navItems = [
    { href: '/projects', label: t('projects') },
    { href: '/about', label: t('about') },
    { href: '/pricing', label: t('pricing') },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link href="/" className="flex items-center space-x-3 group">
          <motion.div
            whileHover={{ scale: 1.08, rotate: 4 }}
            whileTap={{ scale: 0.95 }}
            className="relative"
          >
            <div className="h-10 w-10 rounded-xl bg-linear-to-br from-violet-600 via-purple-600 to-indigo-600 p-0.5 shadow-lg">
              <div className="h-full w-full rounded-[10px] bg-background/95 backdrop-blur flex items-center justify-center">
                <span className="text-xl font-black text-transparent bg-clip-text bg-linear-to-br from-violet-600 to-indigo-600">
                  N
                </span>
              </div>
            </div>
            <div className="absolute inset-0 rounded-xl bg-linear-to-br from-violet-600 to-indigo-600 blur-xl opacity-40 group-hover:opacity-60 transition-opacity duration-300" />
          </motion.div>
          <span className="hidden sm:block font-black text-2xl bg-linear-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">
            Next16 Starter
          </span>
        </Link>

        {/* Center Navigation */}
        <nav className="hidden lg:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 items-center gap-10">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="relative text-sm font-semibold text-muted-foreground hover:text-foreground transition-all duration-300"
            >
              {item.label}
              <motion.span
                className="absolute -bottom-2 left-0 h-0.5 w-0 bg-linear-to-r from-violet-600 to-indigo-600 rounded-full"
                whileHover={{ width: '100%' }}
                initial={{ width: 0 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
              />
            </Link>
          ))}
        </nav>

        {/* Right Side Controls */}
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <LocaleSwitcher />

          {/* Mobile Menu */}
          <Sheet>
            <SheetTrigger asChild className="lg:hidden">
              <Button variant="ghost" size="icon" className="rounded-full">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-80 border-l border-border/50 bg-background/95 backdrop-blur">
              {/* Isi Mobile Menu (Disederhanakan untuk brevity, logika sama seperti sebelumnya) */}
              <div className="flex flex-col gap-8 mt-10">
                 {/* ... Mobile Nav Items ... */}
                 {/* Untuk tombol login di mobile, kita bisa redirect ke halaman /signin biasa, atau trigger modal juga */}
                 {!session && (
                    <Link href="/signin">
                        <Button className="w-full bg-linear-to-r from-violet-600 to-indigo-600">
                            {t('login')}
                        </Button>
                    </Link>
                 )}
              </div>
            </SheetContent>
          </Sheet>

          {/* Desktop User Menu / Auth Modal Trigger */}
          <div className="hidden lg:block">
            {isLoading ? (
              <div className="h-10 w-10 rounded-full bg-muted animate-pulse" />
            ) : session ? (
              // ... LOGIKA DROPDOWN USER (Sama seperti sebelumnya) ...
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="relative h-10 w-10 rounded-full p-0 overflow-hidden ring-2 ring-transparent hover:ring-violet-600 transition-all">
                        <Avatar className="h-10 w-10">
                            <AvatarImage src={session.user?.image || undefined} />
                            <AvatarFallback className="bg-linear-to-br from-violet-600 to-indigo-600 text-white font-bold text-lg">
                            {session.user?.name?.[0] || 'U'}
                            </AvatarFallback>
                        </Avatar>
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-64 mr-4" align="end" sideOffset={10}>
                    {/* ... Isi Dropdown ... */}
                    <DropdownMenuItem asChild>
                        <Link href="/dashboard" className="cursor-pointer">
                            <User className="mr-2 h-4 w-4" /> Dashboard
                        </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => signOut({ callbackUrl: '/' })} className="text-destructive">
                        <LogOut className="mr-2 h-4 w-4" /> {t('logout')}
                    </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              // --- DISINI KITA GANTI LINK MENJADI DIALOG MODAL ---
              <Dialog>
                <DialogTrigger asChild>
                  <Button className="bg-linear-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 font-semibold px-6 shadow-lg">
                    {t('login')}
                  </Button>
                </DialogTrigger>
                
                {/* Content Modal */}
                <DialogContent className="p-0 border-0 bg-transparent shadow-none max-w-md w-full">
                    {/* Title untuk Screen Reader */}
                    <VisuallyHidden>
                        <DialogTitle>Authentication</DialogTitle>
                    </VisuallyHidden>

                    {/* Panggil Component Auth Unified */}
                    <AuthModalContent />
                </DialogContent>
              </Dialog>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}