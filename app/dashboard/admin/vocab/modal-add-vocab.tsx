// src/app/admin/vocab/modal-add-vocab.tsx
"use client";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { VocabFormData } from "@/types/admin";
import { z } from "zod";

const VocabSchema = z.object({
  term: z.string().min(1, "Term is required"),
  slug: z.string().min(1, "Slug is required"),
  translation: z.string().min(1, "Translation is required"),
  phonetic: z.string().optional(),
  partOfSpeech: z.string().optional(),
  gender: z.string().optional(),
  definition: z.string().optional(),
  example: z.string().optional(),
  exampleTranslation: z.string().optional(),
  audioUrl: z.string().optional(),
  imageUrl: z.string().optional(),
  level: z.enum(["A1", "A2", "B1", "B2", "C1", "C2"]),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]),
  tags: z.array(z.string()).default([]),
  languageId: z.number(),
});
import { useState } from "react";
import { Plus, Minus, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function VocabForm({ onSuccess }: { onSuccess?: () => void }) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<VocabFormData>({
    resolver: zodResolver(VocabSchema),
    defaultValues: {
      term: "",
      slug: "",
      translation: "",
      level: "A1",
      difficulty: "EASY",
      tags: [""],
      languageId: 1,
    },
  });

  const handleAddTag = () => {
    const tags = form.getValues("tags");
    form.setValue("tags", [...tags, ""]);
  };

  const handleRemoveTag = (index: number) => {
    const tags = form.getValues("tags");
    form.setValue(
      "tags",
      tags.filter((_, i) => i !== index)
    );
  };

  async function onSubmit(data: VocabFormData) {
    setIsSubmitting(true);
    try {
      const filteredTags = data.tags.filter((tag) => tag.trim() !== "");
      const res = await fetch("/api/admin/vocab", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, tags: filteredTags }),
      });

      if (res.ok) {
        toast.success("Vocab word created!");
        form.reset();
        onSuccess?.();
      } else {
        toast.error("Failed to create vocab word.");
      }
    } catch (error) {
      toast.error("An unexpected error occurred.");
      // console.loglogloglogerror(error);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="term"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Term</FormLabel>
              <FormControl>
                <Input {...field} className="bg-gray-900 border-gray-700 text-white" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="slug"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Slug</FormLabel>
              <FormControl>
                <Input {...field} className="bg-gray-900 border-gray-700 text-white" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="translation"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Translation</FormLabel>
              <FormControl>
                <Input {...field} className="bg-gray-900 border-gray-700 text-white" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="level"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Level</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger className="bg-gray-900 border-gray-700 text-white">
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent className="bg-gray-900 border-gray-700 text-white">
                    {["A1", "A2", "B1", "B2", "C1", "C2"].map((lvl) => (
                      <SelectItem key={lvl} value={lvl} className="hover:bg-gray-800">
                        {lvl}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="difficulty"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Difficulty</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger className="bg-gray-900 border-gray-700 text-white">
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent className="bg-gray-900 border-gray-700 text-white">
                    {["EASY", "MEDIUM", "HARD"].map((d) => (
                      <SelectItem key={d} value={d} className="hover:bg-gray-800">
                        {d}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="languageId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Language</FormLabel>
              <Select
                onValueChange={(v) => field.onChange(Number(v))}
                defaultValue={String(field.value)}
              >
                <FormControl>
                  <SelectTrigger className="bg-gray-900 border-gray-700 text-white">
                    <SelectValue />
                  </SelectTrigger>
                </FormControl>
                <SelectContent className="bg-gray-900 border-gray-700 text-white">
                  <SelectItem value="1">Japanese</SelectItem>
                  <SelectItem value="2">Spanish</SelectItem>
                  <SelectItem value="3">French</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <div>
          <FormLabel>Tags</FormLabel>
          {form.watch("tags").map((_, index) => (
            <div key={index} className="flex gap-2 mt-1">
              <FormField
                control={form.control}
                name={`tags.${index}`}
                render={({ field }) => (
                  <FormItem className="flex-1">
                    <FormControl>
                      <Input {...field} className="bg-gray-900 border-gray-700 text-white" />
                    </FormControl>
                  </FormItem>
                )}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => handleRemoveTag(index)}
                className="text-red-400 hover:bg-gray-800"
              >
                <Minus className="h-4 w-4" />
              </Button>
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleAddTag}
            className="mt-2 border-gray-700 text-gray-300 hover:bg-gray-800"
          >
            <Plus className="h-4 w-4 mr-1" /> Add Tag
          </Button>
        </div>

        <Button type="submit" disabled={isSubmitting} className="w-full bg-blue-600 hover:bg-blue-700">
          {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          Create Vocab Word
        </Button>
      </form>
    </Form>
  );
}
