import Link from 'next/link';

export default function MemberNav() {
  return (
    <aside className="h-[calc(100vh-64px)] w-64 sticky top-16 border-r border-outline-variant/10 bg-slate-100 dark:bg-slate-900 flex flex-col py-6 pl-4 space-y-2 overflow-y-auto">
<div className="mb-8 px-4">
<div className="flex items-center gap-3 mb-2">
<div className="w-10 h-10 rounded-xl bg-surface-container-high flex items-center justify-center">
<span className="material-symbols-outlined text-primary">family_history</span>
</div>
<div>
<div className="text-sm font-bold text-blue-800 dark:text-blue-300">Family ID: 8842</div>
<div className="text-[10px] text-on-surface-variant uppercase tracking-wider">Active Governance</div>
</div>
</div>
</div>
<nav className="flex-1 space-y-1">
<Link className="flex items-center gap-3 py-3 px-4 bg-white dark:bg-slate-800 text-blue-900 dark:text-blue-100 font-bold shadow-sm rounded-l-lg hover:translate-x-1 transition-transform duration-200 ease-in-out" href="/members/bio">
<span className="material-symbols-outlined" data-icon="person">person</span>
<span className="text-sm font-medium">Bio</span>
</Link>
<Link className="flex items-center gap-3 py-3 px-4 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 hover:translate-x-1 transition-transform duration-200 ease-in-out" href="/members/residency">
<span className="material-symbols-outlined" data-icon="home_pin">home_pin</span>
<span className="text-sm font-medium">Residency</span>
</Link>
<Link className="flex items-center gap-3 py-3 px-4 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 hover:translate-x-1 transition-transform duration-200 ease-in-out" href="/members/health">
<span className="material-symbols-outlined" data-icon="medical_services">medical_services</span>
<span className="text-sm font-medium">Health</span>
</Link>
<Link className="flex items-center gap-3 py-3 px-4 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 hover:translate-x-1 transition-transform duration-200 ease-in-out" href="/members/education">
<span className="material-symbols-outlined" data-icon="school">school</span>
<span className="text-sm font-medium">Education</span>
</Link>
<Link className="flex items-center gap-3 py-3 px-4 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 hover:translate-x-1 transition-transform duration-200 ease-in-out" href="/members/income">
<span className="material-symbols-outlined" data-icon="payments">payments</span>
<span className="text-sm font-medium">Income</span>
</Link>
<Link className="flex items-center gap-3 py-3 px-4 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 hover:translate-x-1 transition-transform duration-200 ease-in-out" href="/members/professional">
<span className="material-symbols-outlined" data-icon="work">work</span>
<span className="text-sm font-medium">Professional</span>
</Link>
<Link className="flex items-center gap-3 py-3 px-4 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 hover:translate-x-1 transition-transform duration-200 ease-in-out" href="/members/community">
<span className="material-symbols-outlined" data-icon="groups">groups</span>
<span className="text-sm font-medium">Community</span>
</Link>
<Link className="flex items-center gap-3 py-3 px-4 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 hover:translate-x-1 transition-transform duration-200 ease-in-out" href="/members/religious">
<span className="material-symbols-outlined" data-icon="menu_book">menu_book</span>
<span className="text-sm font-medium">Religious</span>
</Link>
</nav>
</aside>
  );
}
