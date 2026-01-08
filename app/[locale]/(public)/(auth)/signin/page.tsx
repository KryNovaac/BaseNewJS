//app/[locale]/(public)/(auth)/signin/page.tsx
'use client';

import { useTranslations } from 'next-intl';
import { signIn } from 'next-auth/react';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import { useToast } from '@/components/ui/use-toast';
import { Loader2 } from 'lucide-react';
import Link from 'next/link';
import { BottomGradient } from '@/components/ui/BottomGradient';
import { LabelInputContainer } from '@/components/ui/LabelInputContainer';
import { Input } from '@/components/ui/input'; // custom glow
import { Label } from '@/components/ui/label';
import { motion } from 'framer-motion';

export default function SignInPage() {
  const t = useTranslations('Auth');
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    const result = await signIn('credentials', {
      email,
      password,
      redirect: false,
    });

    setLoading(false);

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
        variant: 'success',
      });
      window.location.href = '/dashboard';
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="w-full max-w-md"
      >
        <div className="bg-linear-to-r from-violet-600 via-purple-600 to-indigo-600 p-[1.5px] rounded-2xl shadow-2xl">
          <div className="bg-card rounded-2xl px-8 py-10 shadow-input">
            <h2 className="text-3xl font-bold text-center bg-linear-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">
              {t('login.h1')}
            </h2>
            <p className="mt-2 text-center text-muted-foreground text-sm">
              {t('login.subtitle')}
            </p>

            <form className="my-8" onSubmit={handleSubmit}>
              <LabelInputContainer className="mb-4">
                <Label htmlFor="email">{t('email')}</Label>
                <Input id="email" name="email" type="email" placeholder="you@example.com" required />
              </LabelInputContainer>

              <LabelInputContainer className="mb-8">
                <Label htmlFor="password">{t('password')}</Label>
                <Input id="password" name="password" type="password" placeholder="••••••••" required />
              </LabelInputContainer>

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
                  {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : t('login.button')}
                  {!loading && '→'}
                </span>
                <BottomGradient />
              </button>

              <div className="my-8 h-px w-full bg-linear-to-r from-transparent via-border to-transparent" />

              <p className="text-center text-sm text-muted-foreground">
                {t('noAccount')}{' '}
                <Link href="/signup" className="font-medium text-violet-400 hover:text-violet-300 transition">
                  {t('createAccount')}
                </Link>
              </p>
            </form>
          </div>
        </div>
      </motion.div>
    </div>
  );
}