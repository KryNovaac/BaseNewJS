//app/[locale]/(public)/(auth)/signup/page.tsx
'use client';

import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import { useToast } from '@/components/ui/use-toast';
import { Loader2 } from 'lucide-react';
import Link from 'next/link';
import { BottomGradient } from '@/components/ui/BottomGradient';
import { LabelInputContainer } from '@/components/ui/LabelInputContainer';
import { Input } from '@/components/ui/input'; // custom dengan glow
import { Label } from '@/components/ui/label';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';

export default function SignUpPage() {
  const t = useTranslations('Auth');
  const { toast } = useToast();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    try {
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
        variant: 'success',
      });

      router.push('/auth/signin');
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
              {t('register.h1')}
            </h2>
            <p className="mt-2 text-center text-muted-foreground text-sm">
              {t('register.subtitle')}
            </p>

            <form className="my-8" onSubmit={handleSubmit}>
              <LabelInputContainer className="mb-4">
                <Label htmlFor="name">{t('name')}</Label>
                <Input id="name" name="name" placeholder="John Doe" required />
              </LabelInputContainer>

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
                  {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : t('register.button')}
                  {!loading && '→'}
                </span>
                <BottomGradient />
              </button>

              <div className="my-8 h-px w-full bg-linear-to-r from-transparent via-border to-transparent" />

              <p className="text-center text-sm text-muted-foreground">
                {t('hasAccount')}{' '}
                <Link href="/signin" className="font-medium text-violet-400 hover:text-violet-300 transition">
                  {t('loginLink')}
                </Link>
              </p>
            </form>
          </div>
        </div>
      </motion.div>
    </div>
  );
}