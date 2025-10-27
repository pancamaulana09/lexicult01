// app/profile/[username]/components/skeletons/ProfileHeaderSkeleton.tsx
export default function ProfileHeaderSkeleton() {
  return (
    <div className="border-b p-6">
      <div className="flex flex-col sm:flex-row sm:items-end gap-4">
        <div className="h-20 w-20 rounded-full bg-muted animate-pulse"></div>
        <div className="flex-1 space-y-3">
          <div className="h-6 w-1/3 bg-muted rounded animate-pulse"></div>
          <div className="h-4 w-1/4 bg-muted rounded animate-pulse"></div>
          <div className="h-3 w-2/3 bg-muted rounded animate-pulse"></div>
        </div>
      </div>
    </div>
  );
}
