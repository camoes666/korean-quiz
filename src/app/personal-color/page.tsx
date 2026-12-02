import PersonalColorPageView from '@/components/pages/PersonalColorPageView';
import { getPersonalColorMetadata } from '@/lib/pageSeo';

export const dynamic = 'force-static';
export const metadata = getPersonalColorMetadata('en');

export default function PersonalColorPage() {
  return <PersonalColorPageView locale="en" />;
}
