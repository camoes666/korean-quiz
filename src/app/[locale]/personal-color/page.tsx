import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import PersonalColorPageView from '@/components/pages/PersonalColorPageView';
import { PREFIX_LOCALES, isPrefixLocale } from '@/lib/i18nRoutes';
import { getPersonalColorMetadata } from '@/lib/pageSeo';

interface LocalePersonalColorProps {
  params: Promise<{ locale: string }>;
}

export const dynamic = 'force-static';

export async function generateStaticParams() {
  return PREFIX_LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: LocalePersonalColorProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isPrefixLocale(locale)) return {};
  return getPersonalColorMetadata(locale);
}

export default async function LocalePersonalColorPage({
  params,
}: LocalePersonalColorProps) {
  const { locale } = await params;
  if (!isPrefixLocale(locale)) {
    notFound();
  }
  return <PersonalColorPageView locale={locale} />;
}
