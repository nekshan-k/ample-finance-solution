import { notFound } from "next/navigation";

/* Sends unknown URLs to the styled not-found page inside the site layout. */
export default function CatchAll() {
  notFound();
}
