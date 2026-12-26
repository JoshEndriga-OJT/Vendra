import Link from "next/link";

export default function NotFound() {
  return (
    <main className="wrap py-24 text-center">
      <h1 className="page-title">Page not found</h1>
      <Link href="/" className="btn-primary">Back home</Link>
    </main>
  );
}
