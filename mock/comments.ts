// mock/comments.ts
export const comments = [
  {
    id: 1,
    user: { name: "Ahmad", avatar: "/avatars/a.jpg" },
    text: "Great story! Helped me learn new words.",
    replies: [
      {
        id: 2,
        user: { name: "Lina", avatar: "/avatars/l.jpg" },
        text: "Totally agree! The audio was clear too.",
      },
    ],
  },
];