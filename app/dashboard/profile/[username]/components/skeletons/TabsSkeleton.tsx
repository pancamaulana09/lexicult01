// app/profile/[username]/components/skeletons/TabsSkeleton.tsx
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function TabsSkeleton() {
  return (
    <div className="border-t pt-6 px-4">
      <div className="flex space-x-1 mb-6">
        {["Posts", "Stories", "Achievements", "Friends"].map((tab) => (
          <div
            key={tab}
            className="h-9 w-20 bg-muted rounded-md animate-pulse"
          ></div>
        ))}
      </div>
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <Card key={i} className="p-4">
            <Skeleton className="h-4 w-full" />
          </Card>
        ))}
      </div>
    </div>
  );
}
