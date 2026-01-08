// components/auth/AuthModalContent.tsx
'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, X } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { BottomGradient } from '@/components/ui/BottomGradient'; // Pastikan path sesuai
import { LabelInputContainer } from '@/components/ui/LabelInputContainer'; // Pastikan path sesuai

// Tipe view untuk state
type AuthView = 'signin' | 'signup';

export default function AuthModalContent() {
  const t = useTranslations('Auth');
  const { toast } = useToast();
  const router = useRouter();
  
  // State untuk mengontrol tampilan (Login vs Register)
  const [view, setView] = useState<AuthView>('signin');
  const [loading, setLoading] = useState(false);

  const isLogin = view === 'signin';

  // Handler Gabungan
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const name = formData.get('name') as string;

    try {
      if (isLogin) {
        // --- LOGIKA LOGIN ---
        const result = await signIn('credentials', {
          email,
          password,
          redirect: false,
        });

        if (result?.error) {
          toast({
            title: t('error'),
            description: result.error || 'Login failed',
            variant: 'destructive',
          });
        } else {
          toast({
            title: t('success'),
            description: 'Welcome back!',
            variant: 'default', // Ganti ke variant success jika sudah setup custom variant
          });
          // Refresh router atau redirect
          router.refresh();
          // Opsional: Tutup modal secara programatik jika perlu (biasanya via DialogContext)
          window.location.href = '/dashboard'; 
        }

      } else {
        // --- LOGIKA REGISTER ---
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          body: JSON.stringify({ name, email, password }),
          headers: { 'Content-Type': 'application/json' },
        });

        const result = await res.json();
        if (!res.ok) throw new Error(result.error || 'Registration failed');

        toast({
          title: t('success'),
          description: t('register.success'),
          variant: 'default',
        });
        
        // Otomatis pindah ke view login setelah sukses register
        setView('signin');
      }
    } catch (err) {
      toast({
        title: t('error'),
        description: err instanceof Error ? err.message : 'Something went wrong',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto relative overflow-hidden">
      {/* Background Container Style */}
      <div className="bg-linear-to-r from-violet-600 via-purple-600 to-indigo-600 p-[1.5px] rounded-2xl shadow-2xl">
        <div className="bg-card rounded-2xl px-8 py-10 shadow-input min-h-[500px] flex flex-col justify-center">
          
          <AnimatePresence mode="wait">
            <motion.div
              key={view}
              initial={{ opacity: 0, x: isLogin ? -20 : 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: isLogin ? 20 : -20 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
            >
              {/* Header Dinamis */}
              <h2 className="text-3xl font-bold text-center bg-linear-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">
                {isLogin ? t('login.h1') : t('register.h1')}
              </h2>
              <p className="mt-2 text-center text-muted-foreground text-sm">
                {isLogin ? t('login.subtitle') : t('register.subtitle')}
              </p>

              {/* Form Gabungan */}
              <form className="my-8" onSubmit={handleSubmit}>
                {/* Input Name (Hanya muncul saat Register) */}
                <AnimatePresence>
                  {!isLogin && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <LabelInputContainer className="mb-4">
                        <Label htmlFor="name">{t('name')}</Label>
                        <Input id="name" name="name" placeholder="John Doe" required={!isLogin} />
                      </LabelInputContainer>
                    </motion.div>
                  )}
                </AnimatePresence>

                <LabelInputContainer className="mb-4">
                  <Label htmlFor="email">{t('email')}</Label>
                  <Input id="email" name="email" type="email" placeholder="you@example.com" required />
                </LabelInputContainer>

                <LabelInputContainer className="mb-8">
                  <Label htmlFor="password">{t('password')}</Label>
                  <Input id="password" name="password" type="password" placeholder="••••••••" required />
                </LabelInputContainer>

                {/* Submit Button */}
                <button
                  className={cn(
                    "group/btn relative w-full h-10 rounded-md font-medium text-primary-foreground transition-all",
                    "bg-linear-to-br from-violet-600 to-indigo-600",
                    "shadow-[0px_1px_0px_0px_rgba(255,255,255,0.2)_inset,0px_-1px_0px_0px_rgba(255,255,255,0.1)_inset]",
                    "disabled:opacity-70"
                  )}
                  type="submit"
                  disabled={loading}
                >
                  <span className="flex items-center justify-center gap-2">
                    {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : (isLogin ? t('login.button') : t('register.button'))}
                    {!loading && '→'}
                  </span>
                  <BottomGradient />
                </button>

                <div className="my-8 h-px w-full bg-linear-to-r from-transparent via-border to-transparent" />

                {/* Toggle Link (Realtime Swap) */}
                <p className="text-center text-sm text-muted-foreground">
                  {isLogin ? t('noAccount') : t('hasAccount')}{' '}
                  <button
                    type="button"
                    onClick={() => setView(isLogin ? 'signup' : 'signin')}
                    className="font-medium text-violet-400 hover:text-violet-300 transition focus:outline-hidden underline-offset-4 hover:underline"
                  >
                    {isLogin ? t('createAccount') : t('loginLink')}
                  </button>
                </p>
              </form>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}