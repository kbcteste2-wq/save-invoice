import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";
import { AppSidebar } from "@/components/shared/app-sidebar";
import { AppNavbar } from "@/components/shared/app-navbar";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  return (
    <div className="bg-muted/20 flex min-h-screen">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-border/70 bg-background lg:block">
        <AppSidebar />
      </aside>

      <div className="flex min-h-screen flex-1 flex-col lg:pl-64">
        <AppNavbar user={{ name: session.user.name ?? "Utilisateur" }} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl space-y-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
