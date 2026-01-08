'use client';

import { useState } from 'react';
import { signOut } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { LogOut, User, Palette, Shield, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { ThemeToggle } from '@/components/Shared/themeToggle'; 
import { LocaleSwitcher } from '@/components/Shared/LanguageSwitcher';
import { updateProfile, updatePassword } from '@/app/actions/settings'; // Import Server Actions

interface SettingsProps {
  user: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
    role?: string;
  };
}

export default function SettingsContent({ user }: SettingsProps) {
  const t = useTranslations('Settings');
  
  // State untuk Loading & Feedback
  const [isLoadingProfile, setIsLoadingProfile] = useState(false);
  const [isLoadingPassword, setIsLoadingPassword] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // --- HANDLER: UPDATE PROFILE ---
  const handleUpdateProfile = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoadingProfile(true);
    setMessage(null);

    const formData = new FormData(e.currentTarget);
    const result = await updateProfile(formData);

    if (result.error) {
      setMessage({ text: result.error, type: 'error' });
    } else {
      setMessage({ text: result.success as string, type: 'success' });
    }
    setIsLoadingProfile(false);
  };

  // --- HANDLER: UPDATE PASSWORD ---
  const handleUpdatePassword = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoadingPassword(true);
    setMessage(null);

    const formData = new FormData(e.currentTarget);
    const result = await updatePassword(null, formData); // null karena tidak pakai useFormState yg kompleks

    if (result.error) {
      setMessage({ text: result.error, type: 'error' });
    } else {
      setMessage({ text: result.success as string, type: 'success' });
      // Reset form jika sukses
      (e.target as HTMLFormElement).reset();
    }
    setIsLoadingPassword(false);
  };

  return (
    <div className="w-full">
      {/* Feedback Message Global (Bisa diganti Toast) */}
      {message && (
        <div className={`mb-4 p-3 rounded-md flex items-center gap-2 text-sm ${
          message.type === 'success' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
        }`}>
          {message.type === 'success' ? <CheckCircle className="h-4 w-4"/> : <AlertCircle className="h-4 w-4"/>}
          {message.text}
        </div>
      )}

      <Tabs defaultValue="profile" className="w-full">
        <TabsList>
          <TabsTrigger value="profile" className="gap-2"><User className="h-4 w-4" /> {t('profile')}</TabsTrigger>
          <TabsTrigger value="preferences" className="gap-2"><Palette className="h-4 w-4" /> {t('preferences')}</TabsTrigger>
          <TabsTrigger value="account" className="gap-2"><Shield className="h-4 w-4" /> {t('account')}</TabsTrigger>
        </TabsList>

        {/* === TAB 1: PROFILE === */}
        <TabsContent value="profile" className="mt-6 space-y-6">
          <form onSubmit={handleUpdateProfile}>
            <div className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="name">{t('display_name')}</Label>
                <Input 
                    id="name" 
                    name="name" 
                    defaultValue={user?.name || ''} 
                    placeholder="Your name" 
                    required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="email">{t('email_address')}</Label>
                <Input id="email" defaultValue={user?.email || ''} disabled className="bg-muted text-muted-foreground" />
                <p className="text-[0.8rem] text-muted-foreground">{t('email_notice')}</p>
              </div>
            </div>
            <div className="flex justify-end mt-4">
              <Button type="submit" disabled={isLoadingProfile}>
                {isLoadingProfile && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {t('save')}
              </Button>
            </div>
          </form>
        </TabsContent>

        {/* === TAB 2: PREFERENCES (Tetap Sama) === */}
        <TabsContent value="preferences" className="mt-6 space-y-4">
             <div className="flex items-center justify-between border p-4 rounded-lg bg-card">
                 <div className="space-y-0.5">
                    <span className="font-medium block">{t('appearance')}</span>
                    <span className="text-sm text-muted-foreground">{t('appearance_desc')}</span>
                 </div>
                 <ThemeToggle />
             </div>
             <div className="flex items-center justify-between border p-4 rounded-lg bg-card">
                 <div className="space-y-0.5">
                    <span className="font-medium block">{t('language')}</span>
                    <span className="text-sm text-muted-foreground">{t('language_desc')}</span>
                 </div>
                 <LocaleSwitcher />
             </div>
        </TabsContent>

        {/* === TAB 3: ACCOUNT & LOGOUT === */}
        <TabsContent value="account" className="mt-6 space-y-6">
            
            {/* Password Update Form */}
            <div className="rounded-lg border p-4 bg-card">
                <h3 className="font-medium mb-1">{t('security')}</h3>
                <p className="text-sm text-muted-foreground mb-4">{t('security_desc')}</p>
                
                <form onSubmit={handleUpdatePassword} className="space-y-3">
                    <div className="space-y-1">
                        <Label htmlFor="currentPassword">Current Password</Label>
                        <Input id="currentPassword" name="currentPassword" type="password" required />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-1">
                            <Label htmlFor="newPassword">New Password</Label>
                            <Input id="newPassword" name="newPassword" type="password" required minLength={6} />
                        </div>
                        <div className="space-y-1">
                            <Label htmlFor="confirmPassword">Confirm Password</Label>
                            <Input id="confirmPassword" name="confirmPassword" type="password" required minLength={6} />
                        </div>
                    </div>
                    
                    <div className="pt-2">
                        <Button type="submit" variant="outline" size="sm" disabled={isLoadingPassword}>
                            {isLoadingPassword && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            {t('update_password')}
                        </Button>
                    </div>
                </form>
            </div>

            {/* Logout Section */}
            <div className="rounded-lg border border-red-200 bg-red-50 dark:bg-red-950/20 p-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h3 className="font-medium text-red-600 dark:text-red-400 mb-1">{t('logout')}</h3>
                        <p className="text-sm text-muted-foreground">{t('logout_desc')}</p>
                    </div>
                    <Button 
                        variant="destructive" 
                        onClick={() => signOut({ callbackUrl: '/' })}
                        className="flex items-center gap-2"
                    >
                        <LogOut className="h-4 w-4" />
                        {t('logout_button')}
                    </Button>
                </div>
            </div>
        </TabsContent>

      </Tabs>
    </div>
  );
}