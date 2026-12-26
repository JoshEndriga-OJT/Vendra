"use client";

import { useState } from "react";
import { Store } from "lucide-react";
import { Field } from "@/components/ui/field";
import { request, RequestError } from "@/lib/client";
import { loginSchema } from "@/lib/validation";

export function LoginForm() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");
    const parsed = loginSchema.safeParse(form);
    if (!parsed.success) {
      return setErrors(Object.fromEntries(parsed.error.issues.map((i) => [i.path[0], i.message])));
    }
    setErrors({});
    setPending(true);
    try {
      await request("/api/auth/login", "POST", parsed.data);
      window.location.assign("/admin");
    } catch (error) {
      setMessage(error instanceof RequestError ? error.message : "Sign in failed");
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="w-full max-w-sm space-y-4 rounded-2xl bg-white p-8">
      <div className="flex items-center gap-2 text-xl font-bold">
        <Store className="size-6 text-indigo-600" /> Vendra
      </div>
      <p className="text-sm text-slate-500">Sign in to manage your store.</p>
      <Field label="Email" error={errors.email}>
        <input type="email" autoComplete="username" className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      </Field>
      <Field label="Password" error={errors.password}>
        <input type="password" autoComplete="current-password" className="input" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
      </Field>
      {message && <p role="alert" className="text-sm text-rose-600">{message}</p>}
      <button className="btn-primary w-full" disabled={pending}>{pending ? "Signing in..." : "Sign in"}</button>
    </form>
  );
}
