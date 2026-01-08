'use client';

import { cn } from '@/lib/utils';
import Link from 'next/link';
import { useState, createContext, useContext, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { IconMenu2, IconX } from '@tabler/icons-react';
import { usePathname } from 'next/navigation';

interface Links {
  label: string;
  href?: string;
  icon: React.ReactElement;
  onClick?: () => void;
}

interface SidebarContextProps {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  animate: boolean;
  isLocked: boolean;         // State baru: Apakah sidebar dikunci?
  toggleLock: () => void;    // Fungsi untuk mengunci/membuka kunci
}

const SidebarContext = createContext<SidebarContextProps | undefined>(undefined);

export const useSidebar = () => {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error('useSidebar must be used within a SidebarProvider');
  }
  return context;
};

export const SidebarProvider = ({
  children,
  open: openProp,
  setOpen: setOpenProp,
  animate = true,
}: {
  children: React.ReactNode;
  open?: boolean;
  setOpen?: React.Dispatch<React.SetStateAction<boolean>>;
  animate?: boolean;
}) => {
  const [openState, setOpenState] = useState(false);
  const [isLocked, setIsLocked] = useState(false); // Default: tidak terkunci (hover mode)

  const open = openProp !== undefined ? openProp : openState;
  const setOpen = setOpenProp !== undefined ? setOpenProp : setOpenState;

  // Fungsi toggle lock
  const toggleLock = () => {
    const newLockedState = !isLocked;
    setIsLocked(newLockedState);
    
    // Jika dikunci, paksa buka. Jika dibuka kuncinya, biarkan tetap buka (user masih hover)
    if (newLockedState) {
      setOpen(true);
    }
  };

  return (
    <SidebarContext.Provider value={{ open, setOpen, animate, isLocked, toggleLock }}>
      {children}
    </SidebarContext.Provider>
  );
};

export const Sidebar = ({
  children,
  open,
  setOpen,
  animate,
}: {
  children: React.ReactNode;
  open?: boolean;
  setOpen?: React.Dispatch<React.SetStateAction<boolean>>;
  animate?: boolean;
}) => {
  return (
    <SidebarProvider open={open} setOpen={setOpen} animate={animate}>
      {children}
    </SidebarProvider>
  );
};

export const SidebarBody = (props: React.ComponentProps<typeof motion.div>) => {
  return (
    <>
      <DesktopSidebar {...props} />
      <MobileSidebar {...(props as unknown as React.ComponentProps<'div'>)} />
    </>
  );
};

export const DesktopSidebar = ({
  className,
  children,
  ...props
}: React.ComponentProps<typeof motion.div>) => {
  const { open, setOpen, animate: animateSidebar, isLocked } = useSidebar();
  
  return (
    <motion.div
      className={cn(
        'h-full px-4 py-4 hidden md:flex md:flex-col border-border/50 flex-shrink-0',
        className
      )}
      animate={{
        width: animateSidebar ? (open ? '300px' : '80px') : '300px',
      }}
      // LOGIKA BARU:
      onMouseEnter={() => setOpen(true)} // Masuk -> Selalu buka
      onMouseLeave={() => {
        if (!isLocked) { 
          setOpen(false); // Keluar -> Tutup HANYA JIKA tidak terkunci
        }
      }}
      {...props}
    >
      {children}
    </motion.div>
  );
};

export const MobileSidebar = ({
  className,
  children,
  ...props
}: React.ComponentProps<'div'>) => {
  const { open, setOpen } = useSidebar();
  return (
    <div
      className={cn(
        'h-14 px-4 flex flex-row md:hidden items-center justify-between bg-card border-b border-border/50 w-full',
        className
      )}
      {...props}
    >
      <div className="flex justify-end z-20 w-full">
        <IconMenu2
          className="text-foreground cursor-pointer"
          onClick={() => setOpen(!open)}
        />
      </div>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ x: '-100%', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '-100%', opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className={cn(
              "fixed inset-0 z-[100] flex flex-col bg-card p-10",
              className
            )}
          >
            <div
              className="absolute right-10 top-10 z-50 text-foreground cursor-pointer"
              onClick={() => setOpen(false)}
            >
              <IconX />
            </div>
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const SidebarLink = ({
  link,
  className,
}: {
  link: Links;
  className?: string;
}) => {
  const { open, animate: animateSidebar } = useSidebar();
  const pathname = usePathname();
  const isActive = link.href && pathname === link.href;

  const content = (
    <>
        <div className="flex items-center justify-center min-w-[32px] w-8 h-8 shrink-0">
          <div className={cn(
             "transition-colors duration-200",
             isActive ? "text-violet-500" : "text-muted-foreground group-hover/link:text-foreground"
          )}>
            {link.icon}
          </div>
        </div>

        <motion.span
          animate={{
            display: animateSidebar ? (open ? "inline-block" : "none") : "inline-block",
            opacity: animateSidebar ? (open ? 1 : 0) : 1,
          }}
          transition={{ duration: 0.2 }}
          className={cn(
            "text-sm whitespace-nowrap overflow-hidden pl-3 transition-colors duration-200",
            isActive ? "text-foreground font-medium" : "text-muted-foreground group-hover/link:text-foreground"
          )}
        >
          {link.label}
        </motion.span>
    </>
  );

  return (
    <div className={cn("group/link flex items-center justify-start py-1", className)}>
       {link.href ? (
        <Link 
          href={link.href} 
          className={cn(
            "flex items-center w-full p-2 rounded-md transition-all duration-200",
            isActive ? "bg-violet-500/10" : "hover:bg-accent"
          )}
        >
          {content}
        </Link>
       ) : (
        <button 
          onClick={link.onClick} 
          className={cn(
            "flex items-center w-full p-2 rounded-md transition-all duration-200 hover:bg-accent",
            "bg-transparent border-none cursor-pointer"
          )}
        >
          {content}
        </button>
       )}
    </div>
  );
};