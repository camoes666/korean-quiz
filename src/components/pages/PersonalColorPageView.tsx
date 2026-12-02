import PersonalColorClient from '@/components/PersonalColorClient';
import type { SiteLocale } from '@/lib/i18nRoutes';
import { generatePersonalColorJsonLd } from '@/lib/pageSeo';

export default function PersonalColorPageView({
  locale,
}: {
  locale: SiteLocale;
}) {
  const schemas = generatePersonalColorJsonLd(locale);

  return (
    <>
      {schemas.map((schema, idx) => (
        <script
          key={idx}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}
      <PersonalColorClient />
    </>
  );
}
