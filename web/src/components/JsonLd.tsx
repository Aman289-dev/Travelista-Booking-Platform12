/**
 * Structured data for search engines, in the page that shows the thing it
 * describes:
 *   <JsonLd data={{ '@context': 'https://schema.org', '@type': 'Product', name, ... }} />
 * Every `<` is escaped, so text from the database cannot end the script early.
 */
export default function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  );
}
