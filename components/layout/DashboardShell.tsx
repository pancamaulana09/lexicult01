// components/layout/DashboardShell.tsx
import { Card } from "@/components/ui/card";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="max-w-6xl mx-auto py-6">
      <Card className="p-6 shadow-sm">{children}</Card>
    </div>
  );
}