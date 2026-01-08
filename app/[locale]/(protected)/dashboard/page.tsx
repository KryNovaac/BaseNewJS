import { getTranslations } from 'next-intl/server';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Crown, Users, BarChart3 } from 'lucide-react';
import Link from 'next/link';
import { auth } from '@/lib/auth';

export default async function DashboardPage() {
  // Mengambil translation spesifik dari path JSON yang baru
  const t = await getTranslations('page.protected.dashboard');
  
  const session = await auth();
  const role = session?.user?.role || 'USER';
  const userName = session?.user?.name || session?.user?.email?.split('@')[0] || 'User';

  return (
    <>
      <h1 className="text-4xl font-bold bg-linear-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">
        {t('welcome', { name: userName })}
      </h1>
      <p className="text-xl text-muted-foreground mb-10">
        {t('role', { role })}
      </p>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {role === 'ADMIN' && (
          <>
            {/* === KARTU 1: ADMIN PANEL === */}
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <Crown className="h-6 w-6 text-yellow-500" />
                  {t('admin.panel.title')}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-6">
                  {t('admin.panel.desc')}
                </p>
                <Button asChild className="w-full bg-linear-to-r from-violet-600 to-indigo-600">
                  <Link href="/admin">{t('admin.panel.btn')}</Link>
                </Button>
              </CardContent>
            </Card>

            {/* === KARTU 2: USER MANAGEMENT === */}
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <Users className="h-6 w-6 text-violet-500" />
                  {t('admin.users.title')}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-6">
                  {t('admin.users.desc')}
                </p>
                <Button variant="outline" asChild className="w-full">
                  <Link href="/admin/users">{t('admin.users.btn')}</Link>
                </Button>
              </CardContent>
            </Card>

            {/* === KARTU 3: ANALYTICS === */}
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <BarChart3 className="h-6 w-6 text-indigo-500" />
                  {t('admin.analytics.title')}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-6">
                  {t('admin.analytics.desc')}
                </p>
                <Button variant="outline" asChild className="w-full">
                  <Link href="/admin/analytics">{t('admin.analytics.btn')}</Link>
                </Button>
              </CardContent>
            </Card>
          </>
        )}

        {/* === USER VIEW === */}
        {role === 'USER' && (
          <Card className="col-span-full">
            <CardHeader>
              <CardTitle>{t('user.card.title')}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                {t('user.card.desc')}
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </>
  );
}