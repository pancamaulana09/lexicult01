"use client";

import useSWR from "swr";
import { AdminTable } from "@/components/admin/AdminTable";
import { AdminModal } from "@/components/admin/AdminModal";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import GrammarForm from "./modal-add-grammar";

const fetcher = (url: string) => fetch(url).then(res => res.json());

export default function GrammarPage() {
  const { data: topics = [], mutate } = useSWR("/api/admin/grammar", fetcher);

  const handleDelete = async (id: string) => {
    const confirmed = confirm("Are you sure you want to delete this grammar topic?");
    if (!confirmed) return;

    const res = await fetch(`/api/admin/grammar?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      mutate(); // refresh data
    } else {
      const data = await res.json();
      alert(data.error || "Failed to delete grammar topic");
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Grammar Topics</h1>
        <AdminModal
          title="Create Grammar Topic"
          trigger={
            <Button className="bg-blue-600 hover:bg-blue-700">
              <Plus className="mr-2 h-4 w-4" /> Add Topic
            </Button>
          }
        >
          <GrammarForm onSuccess={() => mutate()} />
        </AdminModal>
      </div>

      <AdminTable
        columns={[
          { key: "slug", label: "Slug" },
          { key: "title", label: "Title" },
          { key: "level", label: "Level" },
          { key: "difficulty", label: "Difficulty" },
          { key: "languageId", label: "Lang ID" },
          { key: "createdAt", label: "Created" },
        ]}
        data={topics}
        onDelete={handleDelete}
      />
    </div>
  );
}
