'use client';

import { LucideIcon } from 'lucide-react';
import { Button } from '@/app/components/ui/button';
import { ArrowRight, CheckCircle } from 'lucide-react';

interface ProductCardProps {
  icon: LucideIcon;
  name: string;
  tagline: string;
  description: string;
  features: string[];
  specs: Array<{ label: string; value: string }>;
  color: string;
  useGradient: boolean;
  onApply?: () => void;
  applyUrl?: string;
}

import Link from 'next/link';

export function ProductCard({
  icon: Icon,
  name,
  tagline,
  description,
  features,
  specs,
  color,
  useGradient,
  onApply,
  applyUrl,
}: ProductCardProps) {
  return (
    <div className="bg-card rounded-3xl p-8 shadow-soft hover:shadow-card transition-all duration-300 group border border-border/50 hover:border-primary/20">
      <div className="flex items-start gap-4 mb-6">
        <div className={`w-14 h-14 rounded-2xl ${useGradient ? `bg-gradient-to-br ${color}` : 'bg-primary/10'} flex items-center justify-center group-hover:scale-110 transition-transform shadow-md`}>
          <Icon className="w-7 h-7 text-white" />
        </div>
        <div className="flex-1">
          <h3 className="text-xl font-bold mb-1 group-hover:text-primary transition-colors">{name}</h3>
          <p className="text-sm text-muted-foreground">{tagline}</p>
        </div>
      </div>

      <p className="text-muted-foreground mb-6 leading-relaxed">{description}</p>

      <div className={`grid grid-cols-${specs.length === 4 ? '2' : '2'} gap-4 mb-6`}>
        {specs.map((spec) => (
          <div key={spec.label} className="bg-secondary/50 rounded-xl p-4 hover:bg-secondary/70 transition-colors">
            <p className="text-xs text-muted-foreground mb-1">{spec.label}</p>
            <p className="font-bold text-sm">{spec.value}</p>
          </div>
        ))}
      </div>

      <div className="space-y-2 mb-6">
        {features.map((feature) => (
          <div key={feature} className="flex items-center gap-2 group/item">
            <CheckCircle className="w-4 h-4 text-success flex-shrink-0 group-hover/item:scale-110 transition-transform" />
            <span className="text-sm">{feature}</span>
          </div>
        ))}
      </div>

      {applyUrl ? (
        <Link href={applyUrl}>
          <Button variant="hero" className="w-full group-hover:shadow-md transition-all">
            Apply Now <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Button>
        </Link>
      ) : (
        <Button variant="hero" className="w-full group-hover:shadow-md transition-all" onClick={onApply}>
          Apply Now <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </Button>
      )}
    </div>
  );
}
