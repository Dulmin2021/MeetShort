import { Sidebar } from "@/components/layout/Sidebar";
import { MobileNav } from "@/components/layout/MobileNav";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background text-on-background flex flex-col md:flex-row">
      <Sidebar />
      <MobileNav />
      <main className="flex-1 md:ml-[280px] min-h-screen flex flex-col pb-16 md:pb-0">
        {children}
      </main>
    </div>
  );
}
