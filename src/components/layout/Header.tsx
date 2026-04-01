export default function Header() {
  return (
    <header className="sticky top-0 z-50 flex items-center justify-between px-6 w-full h-16 border-b-0 bg-gradient-to-b from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 font-sans antialiased text-sm tracking-tight">
      <div className="flex items-center flex-1 max-w-xl">
        <div className="relative w-full">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-lg">search</span>
          <input className="w-full bg-white dark:bg-slate-900 border-0 rounded-lg pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-primary-container shadow-sm transition-shadow" placeholder="Search governance records..." type="text"/>
        </div>
      </div>
      <div className="flex items-center space-x-4">
        <button className="p-2 text-slate-500 hover:bg-blue-50/50 dark:hover:bg-blue-900/20 transition-colors rounded-full active:scale-95 duration-150">
          <span className="material-symbols-outlined">notifications</span>
        </button>
        <div className="h-8 w-[1px] bg-slate-200 dark:bg-slate-700 mx-1"></div>
        <div className="flex items-center space-x-3 pl-2">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-bold text-blue-900 dark:text-blue-100 leading-none">Architectural Curator</p>
            <p className="text-[10px] text-slate-500 font-medium">System Admin</p>
          </div>
          <button className="p-1 text-slate-500 hover:bg-blue-50/50 dark:hover:bg-blue-900/20 transition-colors rounded-full active:scale-95 duration-150">
            <span className="material-symbols-outlined text-3xl">account_circle</span>
          </button>
        </div>
      </div>
    </header>
  );
}
