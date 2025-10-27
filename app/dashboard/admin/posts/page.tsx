"use client";

import useSWR from "swr";
import { AdminTable } from "@/components/admin/AdminTable";
import { AdminModal } from "@/components/admin/AdminModal";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import PostForm from "./modal-add-post";

const fetcher = (url: string) => fetch(url).then(res => res.json());

export default function PostsPage() {
  const { data: posts = [], mutate } = useSWR("/api/admin/posts", fetcher);

  const handleDelete = async (id: string) => {
    const confirmed = confirm("Are you sure you want to delete this post?");
    if (!confirmed) return;

    const res = await fetch(`/api/admin/posts?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      mutate(); // refresh data
    } else {
      const data = await res.json();
      alert(data.error || "Failed to delete post");
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Posts</h1>
        <AdminModal
          title="Create Post"
          trigger={
            <Button className="bg-blue-600 hover:bg-blue-700">
              <Plus className="mr-2 h-4 w-4" /> Add Post
            </Button>
          }
        >
          <PostForm onSuccess={() => mutate()} />
        </AdminModal>
      </div>

      <AdminTable
        columns={[
          { key: "id", label: "ID" },
          { key: "userId", label: "User ID" },
          { key: "content", label: "Content" },
          { key: "tags", label: "Tags" },
          { key: "createdAt", label: "Created" },
        ]}
        data={posts.map((p: any) => ({
          ...p,
          content: p.content.slice(0, 50) + "...",
          tags: p.tags.join(", "),
        }))}
        onDelete={handleDelete}
      />
    </div>
  );
}