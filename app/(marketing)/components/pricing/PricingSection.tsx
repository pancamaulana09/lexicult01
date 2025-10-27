import { User, Users } from "lucide-react";

import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

import { PricingColumn, PricingColumnProps } from "@/components/ui/pricing-column";
import { Section } from "@/components/ui/section";

interface PricingProps {
  title?: string | false;
  description?: string | false;
  plans?: PricingColumnProps[] | false;
  className?: string;
}

export default function PricingSection({
  title = "Master languages. Embrace cultures.",
  description = "Unlock access to Lexicult’s immersive learning tools, cultural resources, and language mastery programs.",
  plans = [
    {
      name: "Free",
      description: "Perfect for curious learners starting their language journey.",
      price: 0,
      priceNote: "No payment. Learn the basics forever.",
      cta: {
        variant: "glow",
        label: "Start learning for free",
        href: "/signup",
      },
      features: [
        "1 starter language course",
        "Basic vocabulary builder",
        "Community forum access",
      ],
      variant: "default",
      className: "hidden lg:flex",
    },
    {
      name: "Pro",
      icon: <User className="size-4" />,
      description: "For passionate learners aiming for fluency and cultural depth.",
      price: 99,
      priceNote: "One-time payment. Lifetime access.",
      cta: {
        variant: "default",
        label: "Unlock Pro Access",
        href: siteConfig.pricing.pro,
      },
      features: [
        `${siteConfig.stats.languages} full language courses`,
        "Interactive grammar workshops",
        "AI-powered pronunciation coach",
        "Cultural immersion lessons",
        "Downloadable study materials",
      ],
      variant: "glow-brand",
    },
    {
      name: "Pro Team",
      icon: <Users className="size-4" />,
      description: "For schools, study groups, and language clubs.",
      price: 499,
      priceNote: "Lifetime access for your entire team.",
      cta: {
        variant: "default",
        label: "Get Team Access",
        href: siteConfig.pricing.team,
      },
      features: [
        "All Pro features for every member",
        "Private group learning rooms",
        "Teacher/admin management tools",
      ],
      variant: "glow",
    },
  ],
  className = "",
}: PricingProps) {
  return (
    <Section className={cn(className)}>
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-12">
        {(title || description) && (
          <div className="flex flex-col items-center gap-4 px-4 text-center sm:gap-8">
            {title && (
              <h2 className="text-3xl leading-tight font-semibold sm:text-5xl sm:leading-tight">
                {title}
              </h2>
            )}
            {description && (
              <p className="text-md text-muted-foreground max-w-[600px] font-medium sm:text-xl">
                {description}
              </p>
            )}
          </div>
        )}
        {plans !== false && plans.length > 0 && (
          <div className="max-w-container mx-auto grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {plans.map((plan) => (
              <PricingColumn
                key={plan.name}
                name={plan.name}
                icon={plan.icon}
                description={plan.description}
                price={plan.price}
                priceNote={plan.priceNote}
                cta={plan.cta}
                features={plan.features}
                variant={plan.variant}
                className={plan.className}
              />
            ))}
          </div>
        )}
      </div>
    </Section>
  );
}
