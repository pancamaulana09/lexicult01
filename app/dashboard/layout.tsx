import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboard - LexiCult",
  description: "Your personalized language learning dashboard",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0f172a",
};

//app/dashboard/layout.tsx
//app/dashboard/layout.tsx
import AppSidebar from "./components/AppSidebar";
import { cookies } from "next/headers";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import React from "react";
import Navbar from "./components/navbar/Navbar";

interface ModulesLayoutProps {
  children: React.ReactNode;
  showRightSidebar?: boolean;
}

export default async function ModulesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const defaultOpen = cookieStore.get("sidebar_stat")?.value === "true";

  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <AppSidebar />
      <main
        className="w-full"
        role="main"
        aria-label="Main dashboard content"
      >
        <div className="px-4 ">
          <Navbar/>
                                                {children}


        

        </div>
      </main>
    </SidebarProvider>
  );
}
