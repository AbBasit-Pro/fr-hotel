"use client";

import { usePathname } from "next/navigation";
import DashboardSidebar from "./Navbar";

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // ✅ Hide sidebar on specific routes
  const hideSidebarRoutes = ["/login", "/register-admin"];
  const hideSidebar = hideSidebarRoutes.includes(pathname);

  return (
    <div>
      {!hideSidebar && <DashboardSidebar />}
      <main className={`${!hideSidebar ? "pt-6 md:ml-64" : ""} transition-all duration-300`}>
        {children}
      </main>
    </div>
  );
}
