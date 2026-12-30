"use client";

import { Send } from "lucide-react";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";

const blank = { fullName: "", phoneNumber: "", emailAddress: "", requirement: "", message: "" };

/* Behaviour is unchanged: the form is front-end only and sends nothing yet. */
export function ContactForm() {
  const [data, setData] = useState(blank);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSending(true);
    setSent(false);
    await new Promise((resolve) => setTimeout(resolve, 1200));
    setData(blank);
    setSending(false);
    setSent(true);
  };

  const bind = (name: keyof typeof blank) => ({
    name,
    value: data[name],
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setData((p) => ({ ...p, [name]: e.target.value })),
    className: "field mt-1.5",
  });

  return (
    <form onSubmit={submit} className="panel space-y-4 p-5 sm:p-8">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-semibold">
          Full Name
          <input {...bind("fullName")} autoComplete="name" required />
        </label>
        <label className="text-sm font-semibold">
          Email
          <input {...bind("emailAddress")} autoComplete="email" inputMode="email" spellCheck={false} required />
        </label>
        <label className="text-sm font-semibold">
          Phone
          <input {...bind("phoneNumber")} autoComplete="tel" inputMode="tel" required />
        </label>
        <label className="text-sm font-semibold">
          I need help with
          <select {...bind("requirement")} required>
            <option value="">Select</option>
            <option value="loan">Loan</option>
            <option value="investment">Investment</option>
            <option value="insurance">Insurance</option>
          </select>
        </label>
      </div>
      <label className="block text-sm font-semibold">
        Message
        <textarea {...bind("message")} rows={5} />
      </label>
      <Button type="submit" className="w-full" disabled={sending}>
        {sending ? "Sending…" : "Send Message"}
        <Send aria-hidden="true" className="h-4 w-4" />
      </Button>
      <p role="status" className="rounded-sm border border-link/40 p-3 text-sm font-semibold empty:hidden">
        {sent ? "Message Sent. Our team will connect shortly." : ""}
      </p>
    </form>
  );
}
