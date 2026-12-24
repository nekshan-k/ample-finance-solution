'use client';

import { Star, Quote } from "lucide-react";
import { Reveal } from '@/app/components/motion/Reveal';
import { useTheme } from '@/app/context/ThemeContext';

export function TestimonialsSection() {
  const { useGradient } = useTheme();

  const testimonials = [
    {
      name: "Priya Sharma",
      role: "Software Engineer",
      content: "I used AMPL to structure my SIPs and insurance together. Seeing everything in one place made my monthly decisions much more confident.",
      rating: 5,
      avatar: "PS",
    },
    {
      name: "Rajesh Kumar",
      role: "Business Owner",
      content: "Loan planning, investment allocation, and risk coverage are now connected for me. The platform keeps my financial choices disciplined.",
      rating: 5,
      avatar: "RK",
    },
    {
      name: "Anita Desai",
      role: "Doctor",
      content: "From policy selection to investment tracking, AMPL gives me clarity. It helps me manage long-term goals without confusion.",
      rating: 5,
      avatar: "AD",
    },
  ];

  return (
    <section className="band relative py-12 sm:py-16 overflow-hidden">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-14 overflow-hidden">
          <span className="inline-block px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-semibold tracking-wide mb-4 border border-primary/20">
            Testimonials 
          </span>
          <h2 className="heading-h2 mb-4 break-words overflow-hidden">
            Trusted by people making{' '}
            <span className={useGradient ? 'gradient-text' : 'solid-text'}>smarter financial decisions</span>
          </h2>
          <p className="text-lg text-muted-foreground break-words overflow-hidden">
            See how individuals and families use AMPL to manage loans, investments, and insurance with clarity and confidence.
          </p>
        </div>

        <Reveal stagger={0.12} className="grid md:grid-cols-3 gap-5 sm:gap-6">
          {testimonials.map((testimonial) => (
            <div key={testimonial.avatar} className="group h-full">
            <div
              className="gold-rule relative h-full bg-card/95 rounded-3xl p-6 sm:p-8 shadow-soft border border-border/50 hover:shadow-card transition-[transform,box-shadow,border-color] duration-base hover:border-gold-400/60 hover:-translate-y-1.5 overflow-hidden"
            >
              <Quote className="absolute top-6 right-6 w-10 h-10 text-gold-400/30 flex-shrink-0" />
              
              <div className="flex gap-1 mb-6 flex-shrink-0">
                {Array.from({ length: testimonial.rating }).map((_, i) => (
                  <Star key={i} className="w-5 h-5 text-gold-400 fill-gold-400 flex-shrink-0" />
                ))}
              </div>
              
              <p className="text-muted-foreground mb-8 leading-relaxed break-words overflow-hidden">
                "{testimonial.content}"
              </p>
              
              <div className="flex items-center gap-4 min-w-0">
                <div className={`w-12 h-12 rounded-full ${useGradient ? 'gradient-primary' : 'solid-primary'} flex items-center justify-center text-primary-foreground font-semibold flex-shrink-0`}>
                  {testimonial.avatar}
                </div>
                <div className="min-w-0">
                  <h4 className="heading-h4 font-semibold text-foreground truncate">{testimonial.name}</h4>
                  <p className="text-sm text-muted-foreground truncate">{testimonial.role}</p>
                </div>
              </div>
            </div>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

