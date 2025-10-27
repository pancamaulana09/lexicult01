// src/app/admin/stories/modal-add-story.tsx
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
import { StoryFormData } from "@/types/admin";
import { z } from "zod";

const StorySchema = z.object({
  slug: z.string().min(1, "Slug is required"),
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  content: z.string().min(1, "Content is required"),
  translation: z.string().optional(),
  level: z.enum(["A1", "A2", "B1", "B2", "C1", "C2"]),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]),
  tags: z.array(z.string()).default([]),
  languageId: z.number(),
  audioUrl: z.string().optional(),
  imageUrl: z.string().optional(),
  quizzes: z.array(z.object({
    question: z.string().min(1, "Question is required"),
    options: z.array(z.string()).min(2, "At least 2 options required"),
    answer: z.string().min(1, "Answer is required"),
    explanation: z.string().optional(),
    difficulty: z.enum(["EASY", "MEDIUM", "HARD"]).optional(),
  })).default([]),
});
import { useState, useCallback, useMemo } from "react";
import { Plus, Minus, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";

interface QuizQuestion {
  question: string;
  options: string[];
  answer: string;
  explanation?: string;
  difficulty?: "EASY" | "MEDIUM" | "HARD";
}

export default function StoryForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([
    { question: "", options: ["", "", "", ""], answer: "" }
  ]);

  const form = useForm<StoryFormData>({
    resolver: zodResolver(StorySchema),
    defaultValues: {
      title: "",
      slug: "",
      content: "",
      description: "",
      level: "A1",
      difficulty: "EASY",
      tags: [""],
      languageId: 1,
      translation: "",
      audioUrl: "",
      imageUrl: "",
    },
  });

  // Memoized tag handlers
  const handleAddTag = useCallback(() => {
    const tags = form.getValues("tags");
    form.setValue("tags", [...tags, ""]);
    toast.success("Tag added!");
  }, [form]);

  const handleRemoveTag = useCallback((index: number) => {
    const tags = form.getValues("tags");
    const filteredTags = tags.filter((_, i) => i !== index);
    form.setValue("tags", filteredTags.length > 0 ? filteredTags : [""]);
    toast.success("Tag removed!");
  }, [form]);

  // Memoized quiz question handlers
  const handleAddQuizQuestion = useCallback(() => {
    setQuizQuestions(prev => [
      ...prev,
      { question: "", options: ["", "", "", ""], answer: "" }
    ]);
    toast.success("Question added!");
  }, []);

  const handleRemoveQuizQuestion = useCallback((index: number) => {
    setQuizQuestions(prev => {
      const newQuestions = prev.filter((_, i) => i !== index);
      return newQuestions.length > 0 ? newQuestions : [{ question: "", options: ["", "", "", ""], answer: "" }];
    });
    toast.success("Question removed!");
  }, []);

  const handleQuizQuestionChange = useCallback((index: number, field: keyof QuizQuestion, value: any) => {
    setQuizQuestions(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  }, []);

  const handleQuizOptionChange = useCallback((questionIndex: number, optionIndex: number, value: string) => {
    setQuizQuestions(prev => {
      const updated = [...prev];
      updated[questionIndex].options[optionIndex] = value;
      return updated;
    });
  }, []);

  const handleAddQuizOption = useCallback((questionIndex: number) => {
    setQuizQuestions(prev => {
      const updated = [...prev];
      updated[questionIndex].options.push("");
      return updated;
    });
    toast.success("Option added!");
  }, []);

  const handleRemoveQuizOption = useCallback((questionIndex: number, optionIndex: number) => {
    setQuizQuestions(prev => {
      const updated = [...prev];
      if (updated[questionIndex].options.length > 1) {
        updated[questionIndex].options = updated[questionIndex].options.filter(
          (_, i) => i !== optionIndex
        );
      }
      return updated;
    });
    toast.success("Option removed!");
  }, []);

  // Memoized form submission
  const onSubmit = useCallback(async (data: StoryFormData) => {
    setIsSubmitting(true);
    try {
      const filteredTags = data.tags.filter(tag => tag.trim() !== "");
      const filteredQuizQuestions = quizQuestions
        .filter(q => 
          q.question.trim() !== "" && 
          q.options.some(opt => opt.trim() !== "") && 
          q.answer.trim() !== ""
        )
        .map(q => ({
          ...q,
          options: q.options.filter(opt => opt.trim() !== "")
        }));

      const storyData = {
        ...data,
        tags: filteredTags,
        quizzes: filteredQuizQuestions
      };

      const res = await fetch("/api/admin/stories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(storyData),
      });

      if (res.ok) {
        toast.success("Story created! 🎉");
        form.reset({
          title: "",
          slug: "",
          content: "",
          description: "",
          level: "A1",
          difficulty: "EASY",
          tags: [""],
          languageId: 1,
          translation: "",
          audioUrl: "",
          imageUrl: "",
        });
        setQuizQuestions([{ question: "", options: ["", "", "", ""], answer: "" }]);
      } else {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to create story");
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to create story ❌");
    } finally {
      setIsSubmitting(false);
    }
  }, [form, quizQuestions]);

  // Memoized form values
  const watchedTags = form.watch("tags");

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {/* Title */}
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

        {/* Description */}
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea
                  {...field}
                  rows={3}
                  className="bg-gray-900 border-gray-700 text-white"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Slug */}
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

        {/* Content */}
        <FormField
          control={form.control}
          name="content"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Content</FormLabel>
              <FormControl>
                <Textarea
                  {...field}
                  rows={8}
                  className="bg-gray-900 border-gray-700 text-white"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Translation */}
        <FormField
          control={form.control}
          name="translation"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Translation</FormLabel>
              <FormControl>
                <Textarea
                  {...field}
                  rows={8}
                  className="bg-gray-900 border-gray-700 text-white"
                  placeholder="Provide the full translated version of the story..."
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Level + Difficulty */}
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

        {/* Audio URL */}
        <FormField
          control={form.control}
          name="audioUrl"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Audio URL</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  placeholder="audio.mp3"
                  className="bg-gray-900 border-gray-700 text-white"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Image URL */}
        <FormField
          control={form.control}
          name="imageUrl"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Image URL</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  placeholder="https://example.com/image.jpg"
                  className="bg-gray-900 border-gray-700 text-white"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Tags */}
        <div>
          <FormLabel>Tags</FormLabel>
          <div className="space-y-2">
            {watchedTags.map((_, index) => (
              <div key={index} className="flex gap-2">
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
          </div>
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

        {/* Quiz Questions */}
        <div className="space-y-6">
          <h3 className="text-lg font-semibold">Quiz Questions</h3>
          {quizQuestions.map((question, index) => (
            <div key={index} className="border border-gray-700 rounded-lg p-4 space-y-4">
              <div className="flex justify-between items-center">
                <h4 className="font-medium">Question {index + 1}</h4>
                {quizQuestions.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRemoveQuizQuestion(index)}
                    className="text-red-400 hover:bg-gray-800"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
              
              <div>
                <FormLabel>Question</FormLabel>
                <Input
                  value={question.question}
                  onChange={(e) => handleQuizQuestionChange(index, "question", e.target.value)}
                  className="bg-gray-900 border-gray-700 text-white mt-1"
                  placeholder="Enter question..."
                />
              </div>

              <div>
                <FormLabel>Options</FormLabel>
                <div className="space-y-2 mt-1">
                  {question.options.map((option, optionIndex) => (
                    <div key={optionIndex} className="flex gap-2">
                      <Input
                        value={option}
                        onChange={(e) => handleQuizOptionChange(index, optionIndex, e.target.value)}
                        className="bg-gray-900 border-gray-700 text-white"
                        placeholder={`Option ${optionIndex + 1}`}
                      />
                      {question.options.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => handleRemoveQuizOption(index, optionIndex)}
                          className="text-red-400 hover:bg-gray-800"
                        >
                          <Minus className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleAddQuizOption(index)}
                    className="mt-2 border-gray-700 text-gray-300 hover:bg-gray-800"
                  >
                    <Plus className="h-4 w-4 mr-1" /> Add Option
                  </Button>
                </div>
              </div>

              <div>
                <FormLabel>Correct Answer</FormLabel>
                <Select
                  value={question.answer}
                  onValueChange={(value) => handleQuizQuestionChange(index, "answer", value)}
                >
                  <SelectTrigger className="bg-gray-900 border-gray-700 text-white mt-1">
                    <SelectValue placeholder="Select correct answer" />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-900 border-gray-700 text-white">
                    {question.options
                      .filter(option => option.trim() !== "")
                      .map((option, optionIndex) => (
                        <SelectItem key={`${index}-${optionIndex}`} value={option} className="hover:bg-gray-800">
                          {option}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <FormLabel>Explanation (Optional)</FormLabel>
                <Textarea
                  value={question.explanation || ""}
                  onChange={(e) => handleQuizQuestionChange(index, "explanation", e.target.value)}
                  className="bg-gray-900 border-gray-700 text-white mt-1"
                  placeholder="Provide explanation for the correct answer..."
                  rows={2}
                />
              </div>

              <div>
                <FormLabel>Difficulty (Optional)</FormLabel>
                <Select
                  value={question.difficulty || "MEDIUM"}
                  onValueChange={(value) => handleQuizQuestionChange(index, "difficulty", value as any)}
                >
                  <SelectTrigger className="bg-gray-900 border-gray-700 text-white mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-900 border-gray-700 text-white">
                    {["EASY", "MEDIUM", "HARD"].map((d) => (
                      <SelectItem key={d} value={d} className="hover:bg-gray-800">
                        {d}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleAddQuizQuestion}
            className="w-full border-gray-700 text-gray-300 hover:bg-gray-800"
          >
            <Plus className="h-4 w-4 mr-1" /> Add Question
          </Button>
        </div>

        {/* Submit */}
        <Button type="submit" disabled={isSubmitting} className="w-full bg-blue-600 hover:bg-blue-700">
          {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          Create Story
        </Button>
      </form>
    </Form>
  );
}