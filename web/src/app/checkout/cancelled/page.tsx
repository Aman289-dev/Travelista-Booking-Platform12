import Link from 'next/link';
import { buttonClass } from '@/components/ui/Button';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({ title: 'Checkout cancelled', description: 'Your test checkout was cancelled.', path: '/checkout/cancelled', noindex: true });

export default function CheckoutCancelled() {
  return (
    <div className="mx-auto flex min-h-screen max-w-2xl flex-col items-start justify-center gap-6 px-6 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Test checkout cancelled</h1>
      <p className="text-muted-foreground">You left test checkout. No reservation has been made.</p>
      <Link href="/" className={buttonClass()}>Return to stays</Link>
    </div>
  );
}
