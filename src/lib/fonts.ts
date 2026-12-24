import localFont from "next/font/local";

/* Subsets of the brand fonts: Latin plus a tiny separate file for the rupee sign. */
export const sans = localFont({ src: "../fonts/inter.woff2", weight: "400 600", variable: "--font-sans", display: "swap" });
export const display = localFont({ src: "../fonts/bricolage.woff2", weight: "700", variable: "--font-display", display: "swap", preload: false });

export const sansRupee = localFont({ src: "../fonts/inter-rupee.woff2", weight: "400 600", variable: "--font-sans-rupee", preload: false, adjustFontFallback: false, declarations: [{ prop: "unicode-range", value: "U+20B9" }] });
export const displayRupee = localFont({ src: "../fonts/bricolage-rupee.woff2", weight: "700", variable: "--font-display-rupee", preload: false, adjustFontFallback: false, declarations: [{ prop: "unicode-range", value: "U+20B9" }] });
