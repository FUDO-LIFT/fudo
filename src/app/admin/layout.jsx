import AdminTopBar from "@/components/admin/layout/AdminTopBar";
import AdminBottomTabs from "@/components/admin/layout/AdminBottomTabs";
import AdminSidebar from "@/components/admin/layout/AdminSidebar";

export default function AdminLayout({ children }) {
  return (
    <div className="min-h-screen bg-bg-primary text-text-primary">
      {/* Mobile Shell */}
      <AdminTopBar />

      {/* Desktop Sidebar */}
      <AdminSidebar />

      {/* Main Content Area */}
      <main className="flex-1 md:ml-60 pt-14 pb-20 md:pt-0 md:pb-0">
        <div className="max-w-6xl mx-auto p-4 md:p-8 lg:p-12">{children}</div>
      </main>

      {/* Mobile Tab Bar */}
      <AdminBottomTabs />
    </div>
  );
}
