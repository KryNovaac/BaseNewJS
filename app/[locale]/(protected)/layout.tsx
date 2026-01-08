// app/[locale]/(protected)/layout.tsx
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { ProtectedSidebar } from '@/components/Shared/ProtectedSidebar';

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user) {
    redirect('/auth/signin');
  }

  return <ProtectedSidebar>{children}</ProtectedSidebar>;
}