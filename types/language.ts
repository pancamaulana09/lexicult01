// src/types/language.ts
export interface Language {
    id: number;
    code: string;
    name: string;
    createdAt: Date;
    updatedAt: Date;
    learners: number; // Computed field for dashboard
  }