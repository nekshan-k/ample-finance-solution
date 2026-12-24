"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";

export interface User {
  name: string;
  phoneNumber: string;
}

async function post(url: string, body: unknown, fallback: string): Promise<Response> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    const error: { error?: string } = await response.json();
    throw new Error(error.error || fallback);
  }
  return response;
}

export async function sendOTP(phoneNumber: string): Promise<void> {
  await post("/api/auth/send-otp", { phoneNumber }, "Failed to send OTP");
}

export async function verifyOTP(phoneNumber: string, otp: string): Promise<User> {
  const response = await post("/api/auth/verify-otp", { phoneNumber, otp }, "Invalid OTP");
  const data: { user: User } = await response.json();
  return data.user;
}

/* One shared session for every consumer, checked once. */
let current: User | null = null;
let checked = false;
const listeners = new Set<() => void>();

function setUser(user: User | null) {
  current = user;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

async function checkSession() {
  if (checked) return;
  checked = true;
  try {
    const response = await fetch("/api/auth/session");
    if (response.ok) setUser(((await response.json()) as { user: User | null }).user);
  } catch (error) {
    console.error("Session check failed:", error);
  }
}

export function useSession() {
  const user = useSyncExternalStore(subscribe, () => current, () => null);

  useEffect(() => {
    // Not needed for first paint, so it waits for an idle moment.
    const timer = window.setTimeout(checkSession, 1500);
    return () => window.clearTimeout(timer);
  }, []);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
  }, []);

  return { user, setUser, logout };
}
