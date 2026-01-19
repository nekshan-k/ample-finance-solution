'use client';

import { Button } from '@/app/components/ui/button';
import { Breadcrumb } from '@/app/components/ui/breadcrumb-custom';
import { LucideIcon } from 'lucide-react';

interface ButtonConfig {
  label: string;
  variant: 'hero' | 'outline' | 'default';
  icon?: LucideIcon;
  onClick?: () => void;
}

interface ProductHeroProps {
  badge: string;
  secondaryBadge?: string;
  title: string;
  titleHighlight: string;
  subtitle: string;
  buttons?: ButtonConfig[];
  useGradient: boolean;
  trustBadges?: string[];
}

export function ProductHero({
  badge,
  secondaryBadge,
  title,
  titleHighlight,
  subtitle,
  buttons = [],
  useGradient,
  trustBadges = [],
}: ProductHeroProps) {
  return (
    <section className="pt-32 pb-12 bg-gradient-to-b from-primary/5 to-transparent">
      <div className="container mx-auto px-4">
        <Breadcrumb />
        
        <div className="max-w-3xl mt-8">
          <div className="flex items-center gap-2 mb-4 flex-wrap">
            <span className="inline-block px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium">
              {badge}
            </span>
            {secondaryBadge && (
              <span className="inline-block px-3 py-1.5 rounded-full bg-success/10 text-success text-xs font-medium">
                {secondaryBadge}
              </span>
            )}
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold mb-6">
            {title} <span className={useGradient ? "gradient-text" : "solid-text"}>{titleHighlight}</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-6">
            {subtitle}
          </p>
          
          {trustBadges.length > 0 && (
            <div className="flex flex-wrap gap-4 mb-8 text-sm text-muted-foreground">
              {trustBadges.map((trust, idx) => (
                <div key={idx} className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-success"></div>
                  <span>{trust}</span>
                </div>
              ))}
            </div>
          )}
          
          <div className="flex flex-wrap gap-4">
            {buttons.map((button, index) => {
              const Icon = button.icon;
              return (
                <Button 
                  key={index}
                  variant={button.variant} 
                  size="lg" 
                  onClick={button.onClick}
                >
                  {button.variant === 'outline' && Icon && <Icon className="w-5 h-5" />}
                  {button.label}
                  {button.variant === 'hero' && Icon && <Icon className="w-5 h-5" />}
                </Button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
