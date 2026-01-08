import { getAllUsers } from '@/app/actions/admin';
import UsersTable from '@/components/admin/UsersTable'; // Perbaiki nama import jika perlu
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getTranslations } from 'next-intl/server'; // Import Server-side i18n

export const dynamic = 'force-dynamic';

export default async function AdminUsersPage() {
  // Parallel fetching: Ambil data user & translasi bersamaan agar lebih cepat
  const [userData, t] = await Promise.all([
    getAllUsers(),
    getTranslations('Admin')
  ]);

  const { data: users, success, error } = userData;

  if (!success) {
    return (
        <div className="p-10 text-center text-red-500">
            Error: {error}
        </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Halaman */}
      <div>
        <h2 className="text-3xl font-bold tracking-tight">{t('title')}</h2>
        <p className="text-muted-foreground">
          {t('subtitle')}
        </p>
      </div>

      {/* Statistik Ringkas */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
            <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">{t('total_users')}</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{users?.length || 0}</div>
            </CardContent>
        </Card>
        <Card>
            <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">{t('admins')}</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold text-violet-600">
                    {users?.filter(u => u.role === 'ADMIN').length || 0}
                </div>
            </CardContent>
        </Card>
      </div>

      {/* Tabel Users */}
      <UsersTable users={users || []} />
    </div>
  );
}