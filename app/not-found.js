import Link from "next/link";
export default function NotFound() {
  return (
    <div className="text-center py-24 px-6">
      <h1 className="text-5xl font-extrabold">🍕 Page not found</h1>
      <p className="mt-3 opacity-70">That link doesn&apos;t lead anywhere. Let&apos;s get you back to the tasty stuff.</p>
      <Link href="/browse" className="btn btn-primary mt-6">Browse Pizza &amp; Pitha</Link>
      <Link href="/" className="btn btn-ghost mt-6 ml-2">Home</Link>
    </div>
  );
}
