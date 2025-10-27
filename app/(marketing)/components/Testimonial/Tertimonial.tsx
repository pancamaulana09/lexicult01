"use client";

import React from "react";
import { InfiniteMovingCards } from "@/components/ui/infinite-moving-cards";

export default function TestimonialSection() {
  return (
    <div className="h-[50rem] rounded-md flex flex-col antialiased bg-background items-center justify-center relative overflow-hidden px-4 my-10">
      
      {/* Header */}
      <div className="text-center max-w-2xl mb-10">
        <h2 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
          What Our Learners Say
        </h2>
        <p className="mt-4 text-lg text-muted-foreground">
          Real stories from language adventurers using Lexicult to explore new cultures,
          master vocab, and connect with people worldwide.
        </p>
      </div>

      {/* Testimonials */}
      <InfiniteMovingCards
        items={testimonials}
        direction="right"
        speed="slow"
      />
      <InfiniteMovingCards
        items={testimonials}
        direction="left"
        speed="slow"
      />
    </div>
  );
}

const testimonials = [
  {
    quote:
      "Lexicult turned my daily commute into a language adventure. In just three months, I went from stumbling over greetings to telling short stories in German.",
    name: "Maria L.",
    title: "B1 German Learner",
  },
  {
    quote:
      "The interactive stories feel like a game, but I’m learning vocabulary without even realizing it. It’s the most fun I’ve had studying a language.",
    name: "James R.",
    title: "French Story Explorer",
  },
  {
    quote:
      "I’ve tried countless apps, but Lexicult’s mix of cultural insights and language challenges keeps me coming back every day.",
    name: "Sofia M.",
    title: "Spanish Culture Enthusiast",
  },
  {
    quote:
      "Being able to follow friends’ progress motivates me. We share stories, exchange corrections, and celebrate milestones together.",
    name: "Lukas P.",
    title: "Lexicult Community Member",
  },
  {
    quote:
      "I started Lexicult to prepare for my move abroad. Now, I’m confident in conversations and excited to keep learning.",
    name: "Akira",
    title: "Polyglot in Progress",
  },
];
