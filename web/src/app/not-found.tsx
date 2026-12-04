import Link from 'next/link';

// Shown, with a 404, for an address that matches no page, and wherever notFound() is called.
export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-4 p-8">
      <h1 className="text-xl font-semibold">Page not found</h1>
      <p className="text-sm text-muted-foreground">That page does not exist.</p>
      <Link href="/" className="text-sm text-primary underline">
        Back to the home page
      </Link>
    </div>
  );
}
