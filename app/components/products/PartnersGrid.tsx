'use client';

interface PartnersGridProps {
  title: string;
  subtitle: string;
  partners: string[];
  useGradient: boolean;
}

export function PartnersGrid({ title, subtitle, partners, useGradient }: PartnersGridProps) {
  return (
    <section className="py-20 bg-secondary/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">
            {title.split(' ').slice(0, -1).join(' ')} <span className={useGradient ? "gradient-text" : "solid-text"}>{title.split(' ').slice(-1)}</span>
          </h2>
          <p className="text-muted-foreground">{subtitle}</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {partners.map((partner) => (
            <div
              key={partner}
              className="bg-card rounded-xl p-4 shadow-soft hover:shadow-card transition-all duration-300 flex items-center justify-center h-20 border border-border/50 hover:border-primary/20 hover:-translate-y-1 group"
            >
              <span className="text-sm font-medium text-center group-hover:text-primary transition-colors">{partner}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
