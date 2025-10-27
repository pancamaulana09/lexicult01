// mock/stories.ts
export type Story = {
  id: string;
  title: string;
  cover: string;
  cefr: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
  type: "Short Story" | "News" | "Dialogue" | "Cultural Tale";
  tags: string[];
  hasAudio: boolean;
  progress: number; // 0–100
  xpReward: number;
  focus: "Vocabulary" | "Grammar" | "Listening";
};

export const stories: Story[] = [
  {
    id: "1",
    title: "The Lost Key",
    cover: "/covers/story1.jpg",
    cefr: "A2",
    type: "Short Story",
    tags: ["Daily Life", "Travel"],
    hasAudio: true,
    progress: 70,
    xpReward: 80,
    focus: "Vocabulary",
  },
  {
    id: "2",
    title: "Market Day in Marrakech",
    cover: "/covers/story2.jpg",
    cefr: "B1",
    type: "Cultural Tale",
    tags: ["Culture", "Travel"],
    hasAudio: true,
    progress: 0,
    xpReward: 120,
    focus: "Listening",
  },
  {
    id: "3",
    title: "Business Meeting",
    cover: "/covers/story3.jpg",
    cefr: "B2",
    type: "Dialogue",
    tags: ["Business", "Work"],
    hasAudio: false,
    progress: 100,
    xpReward: 150,
    focus: "Grammar",
  },
];