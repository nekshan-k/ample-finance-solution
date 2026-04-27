'use client';

import Image from 'next/image';
import { Apple, Play } from 'lucide-react';
function AppStoreLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 384 512" aria-hidden="true" className={className} fill="currentColor">
      <path d="M318.7 268.7c-.2-36.7 16.3-64.5 49.8-84.7-18.8-26.9-47.1-41.7-84.5-44.6-35.4-2.8-74.1 20.7-88.2 20.7-14.9 0-49.2-19.8-76.2-19.8C63.7 141.1 0 186.6 0 275.8c0 26.3 4.8 53.5 14.4 81.6 12.8 36.7 58.9 126.7 107 125.2 25.1-.6 42.8-17.8 75.5-17.8 31.7 0 48.1 17.8 76.1 17.8 48.5-.7 90.2-82.5 102.3-119.3-57.3-27-56.6-91.2-56.6-94.6zM296.5 89.3C323.7 56.3 321.8 26.2 321 15c-24 1.4-51.8 16.3-67.6 35.7-17.4 20.8-27.6 46.5-25.4 74.4 25.9 2 49.4-11.2 68.5-35.8z" />
    </svg>
  )
}
export function AppDownloadSection() {
  const qrData = encodeURIComponent('https://AMPLfinance.app/download');
  const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${qrData}`;

  return (
    <section id="app-download" className="py-10 sm:py-14 lg:py-16 bg-background overflow-hidden">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="relative overflow-visible rounded-[1.15rem] bg-[linear-gradient(90deg,#0a7879_0%,#0f8f8f_48%,#13a7a1_100%)] shadow-[0_24px_50px_-24px_rgba(0,0,0,0.35)] p-6 sm:p-8 lg:p-10">
          <div className="grid lg:grid-cols-[0.84fr_1.16fr] gap-3 lg:gap-1 items-center">
            <div className="relative w-full aspect-[5/4] sm:aspect-[11/9] lg:aspect-[6/5] -mt-2 lg:-mt-[96px] lg:-mb-[66px] lg:-ml-[-96px]">
              <div className="absolute  -bottom-8 h-6 bg-black/20 blur-xl rounded-full hidden lg:block" />
              <Image
                src="/HomePage/Mobiles%201.png"
                alt="AMPL mobile app preview"
                fill
                priority
                className="object-contain object-left lg:scale-[1.2] lg:-translate-x-3"
              />
            </div>

            <div className="text-white lg:ml-3">
              <h2 className="text-3xl sm:text-4xl lg:text-[2.85rem] font-semibold tracking-tight leading-tight mb-5">Use AMPL on your mobile</h2>

              <p className="text-base sm:text-lg leading-relaxed text-white/90 mb-8 max-w-[640px]">
                Structure, allocate, and optimise your money through a unified financial system designed for long-term growth and stability.
              </p>

              <div className="flex flex-wrap items-start gap-3 sm:gap-5">
                <div className="flex flex-wrap gap-3">
                  <button className="group flex items-center gap-2 px-4 py-2.5 bg-black text-white rounded-md hover:opacity-95 transition-all duration-300">
                    <AppStoreLogo className="w-4 h-4 flex-shrink-0" />
                    <span className="text-sm font-medium">App Store</span>
                  </button>

                  <button className="group flex items-center gap-2 px-4 py-2.5 bg-black text-white rounded-md hover:opacity-95 transition-all duration-300">
                    <Play className="w-4 h-4 fill-current flex-shrink-0" />
                    <span className="text-sm font-medium">Google Play</span>
                  </button>
                </div>

                <div className="flex flex-col items-center justify-start gap-1 shrink-0 min-w-[88px]">
                  <div className="w-[clamp(70px,6.5vw,88px)] aspect-square rounded-sm bg-white p-1 shadow-sm">
                    <img src={qrSrc} alt="Scan QR code to download AMPL app" className="w-full h-full" />
                  </div>
                  <p className="text-[11px] sm:text-xs text-white/90 text-center leading-none">Scan to Download</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
