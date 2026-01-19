'use client';

import { Shield, Award, Lock, BadgeCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import { useTheme } from '@/app/context/ThemeContext';

export function TrustSection() {
  const t = useTranslations('trust');
  const { useGradient } = useTheme();

  const trustBadges = [
    {
      icon: Shield,
      titleKey: "sebiRegistered",
      descKey: "sebiDesc",
    },
    {
      icon: Award,
      titleKey: "irdaiLicensed",
      descKey: "irdaiDesc",
    },
    {
      icon: Lock,
      titleKey: "bankGradeSecurity",
      descKey: "bankGradeSecurityDesc",
    },
    {
      icon: BadgeCheck,
      titleKey: "isoCertified",
      descKey: "isoCertifiedDesc",
    },
  ];

  const partners = [
    "HDFC Mutual Fund",
    "SBI Mutual Fund",
    "ICICI Prudential Mutual Fund",
    "Axis Mutual Fund",
    "Kotak Mahindra Mutual Fund",
    "Nippon India Mutual Fund",
    "Tata Mutual Fund",
    "Aditya Birla Sun Life Mutual Fund",
    "Mirae Asset Mutual Fund",
    "DSP Mutual Fund",
    "Franklin Templeton Mutual Fund",
    "UTI Mutual Fund",
    "Canara Robeco Mutual Fund",
    "HSBC Mutual Fund",
    "PGIM India Mutual Fund",
    "Quantum Mutual Fund",
    "Edelweiss Mutual Fund",
    "Union Mutual Fund",
    "Max Life Insurance",
    "Tata AIA",
    "HDFC Life",
    "ICICI Prudential Life",
  ];

  const marqueePartners = [...partners, ...partners];

  return (
    <section className="py-24 bg-secondary/50 overflow-hidden">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16 overflow-hidden">
          <span className="inline-block px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
            {t('tag')}
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold mb-4 break-words overflow-hidden">
            {t('title')}{" "}
            <span className={useGradient ? 'gradient-text' : 'solid-text'}>{t('titleHighlight')}</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto break-words overflow-hidden">
            {t('subtitle')}
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-20 overflow-hidden">
          {trustBadges.map((badge) => (
            <div
              key={badge.titleKey}
              className="bg-card rounded-2xl p-6 text-center shadow-soft hover:shadow-card transition-all duration-300 hover:-translate-y-1 overflow-hidden"
            >
              <div className="w-16 h-16 mx-auto rounded-2xl bg-primary/10 flex items-center justify-center mb-4 flex-shrink-0">
                <badge.icon className="w-8 h-8 text-primary flex-shrink-0" />
              </div>
              <h3 className="font-semibold text-lg mb-2 text-foreground break-words overflow-hidden">{t(badge.titleKey)}</h3>
              <p className="text-sm text-muted-foreground break-words overflow-hidden">{t(badge.descKey)}</p>
            </div>
          ))}
        </div>

        <div className="text-center overflow-hidden">
          <p className="text-sm text-muted-foreground mb-8">
            {t('trustedPartners')}
          </p>

          <div className="partners-marquee relative overflow-hidden opacity-70">
            <div className="pointer-events-none absolute inset-y-0 left-0 w-16 sm:w-24 bg-gradient-to-r from-secondary/50 to-transparent" />
            <div className="pointer-events-none absolute inset-y-0 right-0 w-16 sm:w-24 bg-gradient-to-l from-secondary/50 to-transparent" />

            <div className="partners-track flex items-center gap-4 sm:gap-6 lg:gap-8 w-max">
              {marqueePartners.map((partner, index) => (
                <div
                  key={`${partner}-${index}`}
                  aria-hidden={index >= partners.length}
                  className="px-4 sm:px-6 py-3 bg-card rounded-lg text-sm font-medium text-muted-foreground whitespace-nowrap"
                >
                  {partner}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .partners-marquee {
          mask-image: linear-gradient(to right, transparent, black 10%, black 90%, transparent);
          -webkit-mask-image: linear-gradient(
            to right,
            transparent,
            black 10%,
            black 90%,
            transparent
          );
        }

        .partners-track {
          animation: partnersMarquee 92s linear infinite;
          will-change: transform;
        }

        .partners-marquee:hover .partners-track {
          animation-play-state: paused;
        }

        @keyframes partnersMarquee {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .partners-track {
            animation: none;
          }
        }
      `}</style>
    </section>
  );
}

