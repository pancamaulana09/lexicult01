import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin Dashboard - LexiCult",
  description: "Admin panel for managing LexiCult platform",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0f172a",
};

// src/app/admin/layout.tsx
// src/app/admin/layout.tsx
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { ReactNode } from "react";

export default function AdminRootLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen bg-black text-white">
      <div className="flex-1 flex flex-col">
        <AdminHeader />
        <main className="flex-1 p-6 overflow-y-auto bg-black">
          {children}
        </main>
      </div>
    </div>
  );
}