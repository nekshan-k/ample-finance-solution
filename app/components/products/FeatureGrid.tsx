'use client';

import { LucideIcon } from 'lucide-react';

interface FeatureItem {
  icon: LucideIcon;
  title: string;
  description: string;
}

interface FeatureGridProps {
  features: FeatureItem[];
  columns?: 2 | 3 | 4;
}

export function FeatureGrid({ features, columns = 4 }: FeatureGridProps) {
  const gridCols = columns === 2 
    ? 'grid-cols-1 sm:grid-cols-2' 
    : columns === 3 
    ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
    : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4';
    
  return (
    <section className="py-16">
      <div className="container mx-auto px-4">
        <div className={`grid ${gridCols} gap-6`}>
          {features.map((item) => (
            <div key={item.title} className="text-center">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
                <item.icon className="w-7 h-7 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">{item.title}</h3>
              <p className="text-sm text-muted-foreground">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
