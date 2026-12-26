"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useToast } from "@/components/ui/toast";
import { request, RequestError } from "@/lib/client";

/** Runs an admin mutation, shows a toast, then re-renders server data. */
export function useAction() {
  const router = useRouter();
  const toast = useToast();
  const [sending, setSending] = useState(false);
  const [refreshing, startTransition] = useTransition();
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function run(url: string, method: string, body: unknown, success: string) {
    setSending(true);
    setErrors({});
    try {
      await request(url, method, body);
      toast(success);
      startTransition(() => router.refresh());
      return true;
    } catch (error) {
      if (error instanceof RequestError) setErrors(error.fields);
      toast(error instanceof Error ? error.message : "Request failed", "error");
      return false;
    } finally {
      setSending(false);
    }
  }

  return { run, pending: sending || refreshing, errors, setErrors };
}
