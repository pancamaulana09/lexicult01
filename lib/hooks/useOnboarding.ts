// lib/hooks/useOnboarding.ts
import { useRouter } from 'next/navigation';
import { toast } from 'sonner'; // ✅ perbaikan import
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { onboardingSchema, OnboardingFormData } from '@/lib/schemas/onboardingSchema';

export const useOnboarding = (onSuccess?: () => void) => {
  const router = useRouter();

  const form = useForm<OnboardingFormData>({
    resolver: zodResolver(onboardingSchema),
    defaultValues: {
      targetLanguages: [],
      currentLevel: 'A1',
      learningGoal: 'DAILY',
      dailyStudyTime: 15,
      age: undefined, // ✅ gunakan undefined kalau optional number
      learningStyle: [],
    },
  });

  const onSubmit = async (data: OnboardingFormData) => {
    try {
      const res = await fetch('/api/onboarding/complete', {
        method: 'POST',
        body: JSON.stringify(data),
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include', // ✅ penting untuk Clerk session
      });

      const result = await res.json();

      if (!res.ok) throw new Error(result.error || "Gagal menyimpan data");

      toast.success("✅ Berhasil! Profil belajarmu telah disetel."); // ✅ pakai sonner

      if (onSuccess) onSuccess();
      router.push('/dashboard');
    } catch (error: any) {
      toast.error("❌ " + (error.message || "Terjadi kesalahan")); // ✅ pakai sonner
    }
  };

  return {
    form,
    onSubmit: form.handleSubmit(onSubmit),
    isSubmitting: form.formState.isSubmitting,
  };
};
