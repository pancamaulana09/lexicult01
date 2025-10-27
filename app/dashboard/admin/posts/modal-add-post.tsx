// src/app/admin/posts/modal-add-post.tsx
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
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { PostFormData } from "@/types/admin";
import { z } from "zod";

const PostSchema = z.object({
  userId: z.number().min(1, "User ID is required"),
  content: z.string().min(1, "Content is required"),
  tags: z.array(z.string()).default([]),
  language: z.string().optional(),
});
import { useState } from "react";
import { Plus, Minus, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function PostForm({ onSuccess }: { onSuccess?: () => void }) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<PostFormData>({
    resolver: zodResolver(PostSchema),
    defaultValues: {
      userId: 1,
      content: "",
      tags: [],
      language: "",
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

  const handleTagChange = (index: number, value: string) => {
    const tags = form.getValues("tags");
    tags[index] = value;
    form.setValue("tags", tags);
  };

  async function onSubmit(data: PostFormData) {
    setIsSubmitting(true);
    try {
      const filteredTags = data.tags.filter((tag) => tag.trim() !== "");
      const res = await fetch("/api/admin/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, tags: filteredTags }),
      });

      if (res.ok) {
        toast.success("Post created successfully!");
        form.reset();
        onSuccess?.();
      } else {
        toast.error("Failed to create post.");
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
          name="userId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>User ID</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  {...field}
                  onChange={(e) => field.onChange(Number(e.target.value))}
                  className="bg-gray-900 border-gray-700 text-white"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="content"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Content</FormLabel>
              <FormControl>
                <Textarea
                  {...field}
                  className="bg-gray-900 border-gray-700 text-white"
                  rows={4}
                />
              </FormControl>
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
                      <Input
                        {...field}
                        className="bg-gray-900 border-gray-700 text-white"
                      />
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

        <Button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-blue-600 hover:bg-blue-700"
        >
          {isSubmitting ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : null}
          Create Post
        </Button>
      </form>
    </Form>
  );
}
