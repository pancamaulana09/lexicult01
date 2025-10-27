import {
  User,
  BookOpen,
  Coffee,
  Volume2,
  Music,
  PenTool,
  Flag,
  FileText,
  ShoppingBag,
  Plane,
  Briefcase,
  School,
  Globe,
  MessageSquare
} from "lucide-react";
import { PromptTemplate } from "../types";

export const promptTemplates: PromptTemplate[] = [
  {
    id: "basic-intro",
    title: "Perkenalan Dasar",
    description: "Belajar memperkenalkan diri dalam bahasa Jerman",
    prompt: "Ajari saya cara memperkenalkan diri dalam bahasa Jerman. Berikan contoh kalimat dengan terjemahan dan cara pengucapan.",
    category: "Conversation",
    level: "A1",
    icon: User
  },
  {
    id: "grammar-help",
    title: "Bantuan Grammar",
    description: "Pelajari aturan tata bahasa Jerman",
    prompt: "Jelaskan aturan grammar dasar bahasa Jerman tentang artikel (der, die, das) dengan contoh yang mudah dipahami.",
    category: "Grammar",
    level: "A1-A2",
    icon: BookOpen
  },
  {
    id: "vocabulary-daily",
    title: "Kosakata Harian",
    description: "Pelajari kosakata untuk aktivitas sehari-hari",
    prompt: "Ajari saya 20 kosakata bahasa Jerman untuk aktivitas sehari-hari dengan contoh kalimat penggunaan.",
    category: "Vocabulary",
    level: "A1",
    icon: Coffee
  },
  {
    id: "pronunciation",
    title: "Latihan Pronunciation",
    description: "Perbaiki cara pengucapan bahasa Jerman",
    prompt: "Bantu saya berlatih pronunciation bahasa Jerman. Berikan kata-kata yang sulit diucapkan dengan tips pengucapan.",
    category: "Pronunciation",
    level: "A1-B1",
    icon: Volume2
  },
  {
    id: "conversation-restaurant",
    title: "Percakapan di Restoran",
    description: "Belajar memesan makanan dalam bahasa Jerman",
    prompt: "Ajari saya percakapan lengkap untuk memesan makanan di restoran Jerman, termasuk menyapa, memesan, dan membayar.",
    category: "Conversation",
    level: "A2",
    icon: Music
  },
  {
    id: "verb-conjugation",
    title: "Konjugasi Kata Kerja",
    description: "Pelajari konjugasi kata kerja bahasa Jerman",
    prompt: "Jelaskan cara konjugasi kata kerja 'sein', 'haben', dan 'werden' dalam berbagai tenses dengan contoh kalimat.",
    category: "Grammar",
    level: "A2-B1",
    icon: PenTool
  },
  {
    id: "culture-customs",
    title: "Budaya & Tradisi",
    description: "Pelajari budaya dan tradisi Jerman",
    prompt: "Ceritakan tentang budaya dan tradisi Jerman yang penting untuk dipahami, beserta frasa yang berguna.",
    category: "Culture",
    level: "B1",
    icon: Flag
  },
  {
    id: "business-german",
    title: "Bahasa Jerman Bisnis",
    description: "Pelajari bahasa Jerman untuk konteks profesional",
    prompt: "Ajari saya frasa dan kosakata bahasa Jerman untuk situasi bisnis, meeting, dan email formal.",
    category: "Business",
    level: "B2",
    icon: FileText
  },
  {
    id: "shopping-convo",
    title: "Berbelanja di Jerman",
    description: "Belajar dialog dan kosakata saat berbelanja",
    prompt: "Berikan percakapan umum yang terjadi saat membeli pakaian atau makanan di Jerman. Sertakan ekspresi umum dan cara menawar.",
    category: "Conversation",
    level: "A2-B1",
    icon: ShoppingBag
  },
  {
    id: "travel-dialogue",
    title: "Percakapan Saat Bepergian",
    description: "Kosakata dan ekspresi saat menggunakan transportasi umum",
    prompt: "Tunjukkan contoh percakapan saat membeli tiket kereta, bertanya arah, dan naik taksi di Jerman.",
    category: "Travel",
    level: "B1",
    icon: Plane
  },
  {
    id: "interview-prep",
    title: "Latihan Interview Kerja",
    description: "Persiapan wawancara kerja dalam bahasa Jerman",
    prompt: "Ajari saya bagaimana menjawab pertanyaan umum dalam wawancara kerja berbahasa Jerman, dan contoh perkenalan profesional.",
    category: "Career",
    level: "B2-C1",
    icon: Briefcase
  },
  {
    id: "academic-writing",
    title: "Menulis Akademik",
    description: "Belajar struktur penulisan esai dalam bahasa Jerman",
    prompt: "Jelaskan bagaimana menulis esai akademik dalam bahasa Jerman. Berikan contoh struktur dan kalimat penghubung formal.",
    category: "Writing",
    level: "C1",
    icon: School
  },
  {
    id: "idioms-slang",
    title: "Idioms & Ungkapan",
    description: "Belajar idiom dan slang dalam bahasa Jerman modern",
    prompt: "Berikan 10 idiom atau ungkapan umum dalam bahasa Jerman modern beserta artinya dan penggunaannya.",
    category: "Vocabulary",
    level: "B2-C1",
    icon: MessageSquare
  },
  {
    id: "news-analysis",
    title: "Analisis Berita",
    description: "Diskusi isu terkini dalam bahasa Jerman",
    prompt: "Ambil satu berita terkini dari Jerman dan ajak saya berdiskusi tentang topiknya. Berikan opini, ekspresi pendapat, dan argumen.",
    category: "Discussion",
    level: "C1-C2",
    icon: Globe
  }
];

export const categories = [...new Set(promptTemplates.map(t => t.category))];
export const levels = ["A1", "A2", "B1", "B2", "C1", "C2"];
