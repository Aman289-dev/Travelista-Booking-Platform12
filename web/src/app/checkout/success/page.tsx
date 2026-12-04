import Link from 'next/link';
import { buttonClass } from '@/components/ui/Button';
import { pageMetadata } from '@/lib/seo';
import { isTestPaymentPaid } from '@/server/checkout';

export const dynamic = 'force-dynamic';
export const metadata = pageMetadata({ title: 'Test checkout result', description: 'Check the result of your test payment.', path: '/checkout/success', noindex: true });

export default async function CheckoutSuccess({ searchParams }: { searchParams: Promise<{ session_id?: string | string[] }> }) {
  const { session_id } = await searchParams;
  const paid = await isTestPaymentPaid(session_id);
  return (
    <div className="mx-auto flex min-h-screen max-w-2xl flex-col items-start justify-center gap-6 px-6 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">{paid ? 'Test payment completed' : 'Payment could not be verified'}</h1>
      <p className="text-muted-foreground">{paid
        ? 'Your test payment was successful. This is a sample listing and no reservation has been made.'
        : 'We could not verify a completed test payment. No reservation has been made.'}</p>
      <Link href="/" className={buttonClass()}>Return to stays</Link>
    </div>
  );
}
