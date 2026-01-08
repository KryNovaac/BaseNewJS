// app/[locale]/(public)/layout.tsx
import { NavbarPublic } from '@/components/Shared/NavbarPublic';
import { Footer } from '@/components/Shared/Footer';

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col min-h-screen">
      <NavbarPublic />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}