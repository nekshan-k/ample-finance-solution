'use client'

const officeLatitude = '41.76055'
const officeLongitude = '86.15231'
const officeCoordinates = `${officeLatitude},${officeLongitude}`
const officeMapsLink = `https://www.google.com/maps/search/?api=1&query=${officeCoordinates}`
const officeAddress = [
  '12th FLOOR, UNIT NO. 1216,',
  'C WING, ONE BKC, G Block, Bandra Kurla Complex,',
  'Bandra East, Mumbai, Maharashtra 400051',
]
const googleMapsQuery = encodeURIComponent(officeCoordinates)

export function OfficeLocationMap() {
  return (
    <div className="group relative h-full w-full overflow-hidden bg-[#dfe7ef]">
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-24 bg-gradient-to-b from-white/30 via-white/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

      <div className="pointer-events-none absolute left-4 top-4 z-20 max-w-[300px] rounded-2xl border border-[#d7dde5] bg-white/95 p-4 shadow-[0_18px_48px_rgba(15,23,42,0.18)] backdrop-blur-sm opacity-0 transition-all duration-300 group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100 translate-y-2">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-slate-900">AMPL Wealth Office</p>
            <p className="mt-1 text-xs text-slate-500">Pinned location</p>
          </div>
          <a
            href={officeMapsLink}
            target="_blank"
            rel="noreferrer"
            className="pointer-events-auto text-xs font-medium text-[#2563eb] transition-colors hover:text-[#1d4ed8]"
          >
            Directions
          </a>
        </div>

        <div className="mt-3 space-y-1 text-sm leading-6 text-slate-700">
          {officeAddress.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>

        <a
          href={officeMapsLink}
          target="_blank"
          rel="noreferrer"
          className="pointer-events-auto mt-3 inline-flex text-xs font-medium text-[#2563eb] transition-colors hover:text-[#1d4ed8]"
        >
          View larger map
        </a>
      </div>

      <iframe
        title="AMPL Wealth office location"
        src={`https://www.google.com/maps?q=${googleMapsQuery}&z=17&output=embed`}
        className="h-full w-full border-0"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />
    </div>
  )
}