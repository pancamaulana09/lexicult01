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
import { GrammarFormData } from "@/types/admin";
import { useState } from "react";
import { Plus, Minus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

const GrammarSchema = z.object({
  title: z.string().min(1, "Title is required"),
  slug: z.string().min(1, "Slug is required"),
  shortDesc: z.string().min(1, "Short description is required"),
  fullDesc: z.string().min(1, "Full description is required"),
  level: z.enum(["A1", "A2", "B1", "B2", "C1", "C2"]),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]),
  tags: z.array(z.string()).default([]),
  relatedTopics: z.array(z.string()).default([]),
  examples: z.array(z.object({
    sentence: z.string().min(1, "Sentence is required"),
    translation: z.string().min(1, "Translation is required"),
    explanation: z.string().optional(),
  })).default([]),
  tips: z.array(z.object({
    tip: z.string().min(1, "Tip is required"),
  })).default([]),
  quizzes: z.array(z.object({
    title: z.string().min(1, "Quiz title is required"),
    description: z.string().optional(),
    questions: z.array(z.object({
      question: z.string().min(1, "Question is required"),
      options: z.array(z.string()).min(2, "At least 2 options required"),
      answer: z.string().min(1, "Answer is required"),
    })).min(1, "At least one question required"),
  })).default([]),
  languageId: z.number().min(1, "Language is required"),
});

export default function GrammarForm({ onSuccess }: { onSuccess?: () => void }) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<GrammarFormData>({
    resolver: zodResolver(GrammarSchema),
    defaultValues: {
      title: "",
      slug: "",
      shortDesc: "",
      fullDesc: "",
      level: "A1",
      difficulty: "EASY",
      tags: [""],
      relatedTopics: [""],
      examples: [],
      tips: [],
      quizzes: [],
      languageId: 1,
    },
  });

  const addArrayField = (field: keyof GrammarFormData) => {
    const current = form.getValues(field);
    if (Array.isArray(current)) {
      // @ts-ignore
      form.setValue(
        field,
        [
          ...current,
          field === "examples"
            ? { sentence: "", translation: "" }
            : field === "tips"
            ? { tip: "" }
            : field === "quizzes"
            ? { title: "", questions: [{ question: "", options: [""], answer: "" }] }
            : "",
        ]
      );
    }
  };

  const removeArrayField = (field: keyof GrammarFormData, index: number) => {
    const current = form.getValues(field);
    if (Array.isArray(current)) {
      const updated = current.filter((_, i) => i !== index);
      // @ts-ignore
      form.setValue(field, updated);
    }
  };

  async function onSubmit(data: GrammarFormData) {
    setIsSubmitting(true);
    try {
      const filteredTags = data.tags.filter(tag => tag.trim() !== "");
      const res = await fetch("/api/admin/grammar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, tags: filteredTags }),
      });

      if (res.ok) {
        toast.success("Grammar topic created!");
        form.reset();
        onSuccess?.();
      } else {
        toast.error("Failed to create topic");
      }
    } catch (error) {
      toast.error("Failed to create topic");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {/* Title, Slug, ShortDesc, FullDesc */}
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Title</FormLabel>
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
          name="shortDesc"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Short Description</FormLabel>
              <FormControl>
                <Input {...field} className="bg-gray-900 border-gray-700 text-white" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="fullDesc"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Full Description</FormLabel>
              <FormControl>
                <Textarea {...field} className="bg-gray-900 border-gray-700 text-white" rows={4} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Level & Difficulty */}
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

        {/* Language */}
        <FormField
          control={form.control}
          name="languageId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Language</FormLabel>
              <Select onValueChange={(v) => field.onChange(Number(v))} defaultValue={String(field.value)}>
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

        {/* Tags */}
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
                onClick={() => removeArrayField("tags", index)}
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
            onClick={() => addArrayField("tags")}
            className="mt-2 border-gray-700 text-gray-300 hover:bg-gray-800"
          >
            <Plus className="h-4 w-4 mr-1" /> Add Tag
          </Button>
        </div>

        {/* Examples */}
        <div>
          <FormLabel>Examples</FormLabel>
          {form.watch("examples")?.map((_, index) => (
            <div key={index} className="border border-gray-700 p-3 rounded mt-2">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-gray-400">Example {index + 1}</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeArrayField("examples", index)}
                  className="text-red-400 hover:bg-gray-800"
                >
                  <Minus className="h-4 w-4" />
                </Button>
              </div>
              <FormField
                control={form.control}
                name={`examples.${index}.sentence`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Sentence</FormLabel>
                    <FormControl>
                      <Input {...field} className="bg-gray-900 border-gray-700 text-white" />
                    </FormControl>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name={`examples.${index}.translation`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Translation</FormLabel>
                    <FormControl>
                      <Input {...field} className="bg-gray-900 border-gray-700 text-white" />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => addArrayField("examples")}
            className="mt-2 border-gray-700 text-gray-300 hover:bg-gray-800"
          >
            <Plus className="h-4 w-4 mr-1" /> Add Example
          </Button>
        </div>

        <Button type="submit" disabled={isSubmitting} className="w-full bg-blue-600 hover:bg-blue-700">
          {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          Create Grammar Topic
        </Button>
      </form>
    </Form>
  );
}
