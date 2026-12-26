import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/login-form";
import { getAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata = { title: "Sign in · Vendra" };

export default async function LoginPage() {
  if (await getAdmin()) redirect("/admin");
  return (
    <main className="flex min-h-dvh items-center justify-center bg-slate-900 p-4">
      <LoginForm />
    </main>
  );
}
