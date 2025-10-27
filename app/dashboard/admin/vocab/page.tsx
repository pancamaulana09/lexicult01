"use client";

import useSWR from "swr";
import { AdminTable } from "@/components/admin/AdminTable";
import { AdminModal } from "@/components/admin/AdminModal";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import VocabForm from "./modal-add-vocab";

const fetcher = (url: string) => fetch(url).then(res => res.json());

export default function VocabPage() {
  const { data: words = [], mutate } = useSWR("/api/admin/vocab", fetcher);

  const handleDelete = async (id: string) => {
    const confirmed = confirm("Are you sure you want to delete this vocabulary word?");
    if (!confirmed) return;

    const res = await fetch(`/api/admin/vocab?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      mutate(); // refresh data
    } else {
      const data = await res.json();
      alert(data.error || "Failed to delete vocabulary word");
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Vocabulary</h1>
        <AdminModal
          title="Add Vocabulary Word"
          trigger={
            <Button className="bg-blue-600 hover:bg-blue-700">
              <Plus className="mr-2 h-4 w-4" /> Add Word
            </Button>
          }
        >
          <VocabForm onSuccess={() => mutate()} />
        </AdminModal>
      </div>

      <AdminTable
        columns={[
          { key: "id", label: "ID" },
          { key: "term", label: "Term" },
          { key: "translation", label: "Translation" },
          { key: "level", label: "Level" },
          { key: "difficulty", label: "Difficulty" },
          { key: "languageId", label: "Lang ID" },
        ]}
        data={words}
        onDelete={handleDelete}
      />
    </div>
  );
}