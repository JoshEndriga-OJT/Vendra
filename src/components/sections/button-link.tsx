import Link from "next/link";

export function ButtonLink({ href, label, className = "btn-primary" }: { href: string; label: string; className?: string }) {
  if (!href || !label) return null;
  return <Link href={href} className={className}>{label}</Link>;
}
