"use client";
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';

export default function MemberTabBar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const familyId = searchParams?.get('familyId') || '';
  const memberId = searchParams?.get('memberId') || '';

  const getHref = (path: string) => {
    if (!familyId && !memberId) return path;
    const query = new URLSearchParams();
    if (familyId) query.set('familyId', familyId);
    if (memberId) query.set('memberId', memberId);
    return `${path}?${query.toString()}`;
  };

  const tabs = [
    { label: 'Bio', path: '/members/bio', icon: 'person' },
    { label: 'Residency', path: '/members/residency', icon: 'home' },
    { label: 'Health', path: '/members/health', icon: 'medical_services' },
    { label: 'Education', path: '/members/education', icon: 'school' },
    { label: 'Income', path: '/members/income', icon: 'payments' },
    { label: 'Professional', path: '/members/professional', icon: 'business_center' },
    { label: 'Community', path: '/members/community', icon: 'groups' },
    { label: 'Religious', path: '/members/religious', icon: 'church' },
  ];

  return (
    <div className="w-full px-8 pt-8 max-w-[1440px] mx-auto">
      <div className="flex overflow-x-auto gap-1 bg-surface-container-low p-1 rounded-xl w-full">
        {tabs.map((tab) => {
          const isActive = pathname === tab.path;
          return (
            <Link
              key={tab.path}
              href={getHref(tab.path)}
              className={`flex flex-1 whitespace-nowrap items-center justify-center gap-2 px-4 py-3 text-sm transition-all duration-300 rounded-lg ${
                isActive
                  ? 'font-semibold bg-white text-blue-700 shadow-sm'
                  : 'font-medium text-slate-600 hover:bg-slate-200'
              }`}
            >
              <span className="material-symbols-outlined" data-icon={tab.icon}>
                {tab.icon}
              </span>
              {tab.label}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
