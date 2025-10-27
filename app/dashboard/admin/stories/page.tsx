"use client";

import useSWR from "swr";
import { AdminTable } from "@/components/admin/AdminTable";
import { AdminModal } from "@/components/admin/AdminModal";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import StoryForm from "./modal-add-story";

const fetcher = (url: string) => fetch(url).then(res => res.json());

export default function StoriesPage() {
  const { data: stories = [], mutate } = useSWR("/api/admin/stories", fetcher);

  const handleDelete = async (id: string) => {
    const confirmed = confirm("Are you sure you want to delete this story?");
    if (!confirmed) return;

    const res = await fetch(`/api/admin/stories?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      mutate(); // refresh data
    } else {
      const data = await res.json();
      alert(data.error || "Failed to delete story");
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Stories</h1>
        <AdminModal
          title="Create New Story"
          trigger={
            <Button className="bg-blue-600 hover:bg-blue-700">
              <Plus className="mr-2 h-4 w-4" /> Add Story
            </Button>
          }
        >
          <StoryForm onSuccess={() => mutate()} />
        </AdminModal>
      </div>

      <AdminTable
        columns={[
          { key: "slug", label: "Slug" },
          { key: "title", label: "Title" },
          { key: "level", label: "Level" },
          { key: "difficulty", label: "Difficulty" },
          { key: "languageId", label: "Lang ID" },
          {
            key: "audioUrl",
            label: "Audio",
            render: (value: string) =>
              value ? (
                <audio controls className="w-full max-w-[200px]">
                  <source src={value} type="audio/mpeg" />
                  Your browser does not support the audio element.
                </audio>
              ) : (
                <span className="text-gray-400">No audio</span>
              ),
          },
          {
            key: "imageUrl",
            label: "Image",
            render: (value: string) =>
              value ? (
                <img src={value} alt="Story" className="w-16 h-16 object-cover rounded" />
              ) : (
                <span className="text-gray-400">No image</span>
              ),
          },
          { key: "createdAt", label: "Created" },
        ]}
        data={stories}
        onDelete={handleDelete}
      />
    </div>
  );
}
