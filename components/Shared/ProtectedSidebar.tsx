/* eslint-disable react/no-children-prop */
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react'; 
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';

import {
  LayoutDashboard,
  FolderOpen,
  Settings,
  Globe,
  Lock,
  Unlock,
  Users // Tambahkan icon Users untuk Admin
} from 'lucide-react';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
// PERBAIKAN PATH: Pastikan sesuai struktur folder Anda
import { ThemeToggle } from '@/components/Shared/themeToggle'; 
import { LocaleSwitcher } from '@/components/Shared/LanguageSwitcher'; 
import {
  Sidebar,
  SidebarBody,
  SidebarLink,
  useSidebar 
} from '@/components/Shared/sidebar'; // Sesuaikan path sidebar UI

// IMPORT MODAL & SETTINGS CONTENT
import { Modal } from '@/components/ui/modal';
import SettingsContent from '@/components/settings/SettingsContent';

// --- SUB-COMPONENT: SIDEBAR CONTENT ---
const SidebarContent = ({ 
    links, 
    user, 
    pathname, 
    onOpenSettings 
}: any) => {
  const { open, isLocked, toggleLock } = useSidebar();
  const t = useTranslations('Sidebar');
  const isActive = (href: string) => pathname === href;

  return (
    <SidebarBody className="bg-card/50 justify-between gap-10 py-4">
          
      {/* === BAGIAN ATAS === */}
      <div className="flex flex-col flex-1 overflow-y-auto overflow-x-hidden">
        
        {/* Logo & Lock */}
        <div className="flex items-center justify-between px-2 mb-8 h-10 min-h-10">
           <div className="flex items-center gap-3 overflow-hidden">
              <Link href="/dashboard" className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-violet-600 flex items-center justify-center shrink-0">
                  <span className="text-lg font-bold text-white">N</span>
                </div>
                {open && (
                  <motion.span 
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    className="font-bold text-lg text-foreground whitespace-nowrap"
                  >
                    Next16 
                  </motion.span>
                )}
              </Link>
           </div>
           {open && (
             <motion.button
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                onClick={toggleLock}
                className={cn(
                  "flex items-center justify-center p-1.5 rounded-md transition-all",
                  isLocked 
                    ? "bg-violet-100 text-violet-600 dark:bg-violet-900/30 dark:text-violet-400" 
                    : "text-muted-foreground hover:bg-accent"
                )}
             >
               {isLocked ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
             </motion.button>
           )}
        </div>

        {/* Links Navigation */}
        <nav className="flex flex-col gap-2">
          {links.map((link: any) => (
            <SidebarLink
              key={link.href}
              link={link}
              className={cn(
                "rounded-lg transition-colors", 
                isActive(link.href) && "bg-violet-600/10"
              )}
            />
          ))}
        </nav>
      </div>

      {/* === BAGIAN BAWAH: PROFILE & SETTINGS TRIGGER === */}
      <div className="mt-auto">
        <div className="h-[1px] w-full bg-border/40 mb-4 mx-auto w-[90%]" />

        <div className={cn(
            "flex items-center group transition-all duration-200",
            open ? "justify-between px-2" : "justify-center"
        )}>
            {/* Kiri: Avatar & Info User */}
            <div className="flex items-center gap-3 overflow-hidden">
                <Avatar className="h-9 w-9 shrink-0 ring-2 ring-violet-600/20 cursor-pointer">
                    <AvatarImage src={user.image || undefined} />
                    <AvatarFallback className="bg-violet-600 text-white text-xs font-bold">
                        {user.name?.[0]?.toUpperCase() || 'A'}
                    </AvatarFallback>
                </Avatar>
                
                {open && (
                    <motion.div
                        initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                        className="flex flex-col truncate"
                    >
                        <span className="text-sm font-medium text-foreground truncate">
                            {user.name}
                        </span>
                        <span className="text-xs text-muted-foreground truncate">
                             {user.email?.split('@')[0]}
                        </span>
                    </motion.div>
                )}
            </div>

            {/* Kanan: Tombol Gear (Membuka Modal) */}
            {open && (
                <button 
                    onClick={onOpenSettings}
                    className="p-2 rounded-md text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
                    title={t('settings')}
                >
                    <Settings className="h-5 w-5" />
                </button>
            )}
        </div>
      </div>

    </SidebarBody>
  );
}

// --- MAIN COMPONENT ---
export function ProtectedSidebar({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false); 

  const { data: session } = useSession();
  const pathname = usePathname();
  const t = useTranslations('Sidebar');
  
  // Default fallback user agar tidak crash saat loading
  const user = session?.user || { name: "User", email: "", image: null, role: "USER" };

  // Definisi Menu
  const links = [
    { label: t('dashboard'), href: '/dashboard', icon: <LayoutDashboard className="h-5 w-5" /> },
    { label: t('projects'), href: '/projects', icon: <FolderOpen className="h-5 w-5" /> },
    { label: t('web'), href: '/web', icon: <Globe className="h-5 w-5" /> },
  ];

  // LOGIKA ADMIN: Tambahkan menu jika role = ADMIN
  if (user.role === 'ADMIN') {
    links.push({
      label: t('users'), // Menggunakan translasi 'Manajemen Pengguna'
      href: '/users',
      icon: <Users className="h-5 w-5" />
    });
  }

  return (
    <>
      <div className="flex h-screen w-full bg-background overflow-hidden">
        {/* Sidebar */}
        <Sidebar open={open} setOpen={setOpen} animate={true}>
           <SidebarContent 
                links={links} 
                user={user} 
                pathname={pathname}
                onOpenSettings={() => setIsSettingsOpen(true)} 
           />
        </Sidebar>

        {/* Content Area */}
        <div className="flex flex-1 flex-col h-full overflow-hidden">
          
          {/* HEADER KANAN ATAS (Theme & Lang) */}
          <header className="h-16 shrink-0 flex items-center justify-end gap-4 px-8 bg-background">
                <div className="flex items-center gap-2">
                    <ThemeToggle />
                    <LocaleSwitcher />
                </div>
          </header>

          {/* Main Content Rendered Here */}
          <div className="flex-1 w-full bg-background px-8 pb-8 overflow-y-auto">
               <div className="min-h-full rounded-2xl border border-border/10 bg-card/50 p-10 shadow-sm">
                  {children}
               </div>
          </div>
        </div>
      </div>

      {/* MODAL COMPONENT (Settings) */}
      <Modal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)}
        title={t('settings')}
      >
        <SettingsContent user={user} />
      </Modal>
    </>
  );
}