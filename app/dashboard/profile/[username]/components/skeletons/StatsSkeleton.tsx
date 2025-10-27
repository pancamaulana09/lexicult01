// app/profile/[username]/components/skeletons/StatsSkeleton.tsx
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function StatsSkeleton() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 my-6 px-4 border">
      {Array.from({ length: 4 }).map((_, i) => (
        <Card key={i} className="p-4">
          <Skeleton className="h-6 w-6 rounded-full mb-2 mx-auto" />
          <Skeleton className="h-6 w-16 mx-auto" />
          <Skeleton className="h-3 w-20 mx-auto mt-1" />
        </Card>
      ))}
    </div>
  );
}
