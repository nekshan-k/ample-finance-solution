'use client';

interface StatsBarProps {
  stats: Array<{ label: string; value: string }>;
  columns?: 2 | 4;
}

export function StatsBar({ stats, columns = 4 }: StatsBarProps) {
  const gridCols = columns === 2 ? 'grid-cols-2' : 'grid-cols-2 lg:grid-cols-4';
  
  return (
    <section className="py-12 border-b border-border">
      <div className="container mx-auto px-4">
        <div className={`grid ${gridCols} gap-6 sm:gap-8`}>
          {stats.map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="text-2xl sm:text-3xl font-bold text-primary mb-1">{stat.value}</p>
              <p className="text-sm text-muted-foreground">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
