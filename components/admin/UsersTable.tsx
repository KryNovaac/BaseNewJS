'use client';

import { useState } from 'react';
import { updateUserRole, deleteUser } from '@/app/actions/admin'; // Pastikan path benar
import { Role } from '@prisma/client';
import { format } from 'date-fns';
import { Loader2, MoreHorizontal, Shield, Trash2, UserCog, User } from 'lucide-react';
import { useTranslations } from 'next-intl'; // Import i18n Hook

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface UserData {
  id: string;
  name: string | null;
  email: string | null;
  role: Role;
  image: string | null;
  createdAt: Date;
}

export default function UsersTable({ users }: { users: UserData[] }) {
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const t = useTranslations('Admin'); // Menggunakan namespace 'Admin'

  const handleRoleChange = async (userId: string, newRole: Role) => {
    setLoadingId(userId);
    const res = await updateUserRole(userId, newRole);
    setLoadingId(null);
    if (!res.success) alert(res.error);
  };

  const handleDelete = async (userId: string) => {
    // Translasi pesan konfirmasi
    if (!confirm(t('confirm_delete'))) return;
    
    setLoadingId(userId);
    const res = await deleteUser(userId);
    setLoadingId(null);
    if (!res.success) alert(res.error);
  };

  return (
    <div className="rounded-md border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t('table_user')}</TableHead>
            <TableHead>{t('table_role')}</TableHead>
            <TableHead className="hidden md:table-cell">{t('table_joined')}</TableHead>
            <TableHead className="text-right">{t('table_actions')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user) => (
            <TableRow key={user.id}>
              <TableCell className="flex items-center gap-3">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={user.image || undefined} />
                  <AvatarFallback>{user.name?.[0] || 'U'}</AvatarFallback>
                </Avatar>
                <div className="flex flex-col">
                  <span className="font-medium text-sm">{user.name || t('unnamed')}</span>
                  <span className="text-xs text-muted-foreground">{user.email}</span>
                </div>
              </TableCell>
              <TableCell>
                <Badge variant={user.role === 'ADMIN' ? 'default' : 'secondary'}>
                  {user.role}
                </Badge>
              </TableCell>
              <TableCell className="hidden md:table-cell text-sm text-muted-foreground">
                {format(new Date(user.createdAt), 'PP')}
              </TableCell>
              <TableCell className="text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-8 w-8 p-0">
                        {loadingId === user.id ? <Loader2 className="h-4 w-4 animate-spin"/> : <MoreHorizontal className="h-4 w-4" />}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuLabel>{t('table_actions')}</DropdownMenuLabel>
                    <DropdownMenuItem onClick={() => handleRoleChange(user.id, 'ADMIN')}>
                        <Shield className="mr-2 h-4 w-4" /> {t('make_admin')}
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleRoleChange(user.id, 'STAFF')}>
                        <UserCog className="mr-2 h-4 w-4" /> {t('make_staff')}
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleRoleChange(user.id, 'USER')}>
                        <User className="mr-2 h-4 w-4" /> {t('make_user')}
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => handleDelete(user.id)} className="text-red-600">
                        <Trash2 className="mr-2 h-4 w-4" /> {t('delete')}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}