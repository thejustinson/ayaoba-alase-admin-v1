import Sidebar from '@/components/Sidebar';
import MobileMenu from '@/components/MobileMenu';
import ProtectedRoute from '@/components/ProtectedRoute';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute>
      <div className="flex min-h-screen bg-background">
        <Sidebar />
        <MobileMenu />
        <main className="flex-1 ml-0 md:ml-64 p-3 md:p-6 lg:p-8 pt-14 md:pt-8">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}

