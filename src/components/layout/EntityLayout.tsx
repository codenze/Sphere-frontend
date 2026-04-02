"use client";
import React from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export interface TabConfig {
  id: string;
  label: string;
  href: string;
}

export default function EntityLayout({
  title,
  subtitle,
  entityId,
  tabs,
  children,
  onSave,
  onDiscard,
  isSaving = false,
  extraActions,
  isReadOnly = false,
  status = "DRAFT"
}: {
  title: string;
  subtitle: string;
  entityId?: string;
  tabs: TabConfig[];
  children: React.ReactNode;
  onSave?: () => void;
  onDiscard?: () => void;
  isSaving?: boolean;
  extraActions?: React.ReactNode;
  isReadOnly?: boolean;
  status?: string;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const mode = searchParams.get("mode") || "edit";
  const effectiveReadOnly = isReadOnly || mode === "view";

  return (
    <div className="flex-1 flex flex-col h-screen overflow-hidden">
      {/* Sub-Header / Navigation Tabs */}
      <div className="bg-surface px-8 pt-6 shadow-sm z-10">
        <div className="flex items-center justify-between mb-6">
          <div>
            <nav className="flex items-center gap-2 text-xs text-on-surface-variant mb-2 font-bold uppercase tracking-widest">
                <Link href="/families" className="hover:underline text-primary">Registry</Link>
                <span className="material-symbols-outlined text-[10px]">chevron_right</span>
                <span>Entity Scope</span>
            </nav>
            <h2 className="text-3xl font-black text-primary tracking-tight">{title}</h2>
            <p className="text-sm font-medium text-slate-500 mt-2">{subtitle}</p>
          </div>
          <div className="flex items-center gap-3">
             {mode === "view" && status === "DRAFT" && (
                <button 
                  onClick={() => router.push(`${pathname}?mode=edit`)}
                  className="bg-amber-600 hover:bg-amber-700 text-white px-6 py-2.5 rounded-lg text-sm font-bold shadow-md hover:shadow-lg transition-all active:scale-95 flex items-center gap-2"
                >
                  <span className="material-symbols-outlined text-sm">edit</span>
                  <span>Edit Mode</span>
                </button>
             )}
             {!effectiveReadOnly && onDiscard && <button onClick={onDiscard} className="px-4 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-100 rounded-lg transition-colors">Discard</button>}
             {extraActions}
             {!effectiveReadOnly && onSave && (
                <button onClick={onSave} disabled={isSaving} className="bg-primary hover:bg-primary-container disabled:opacity-50 text-white px-8 py-2.5 rounded-lg text-sm font-bold shadow-md hover:shadow-lg transition-all active:scale-95 flex items-center gap-2">
                  <span>{isSaving ? "Syncing..." : "Save Record"}</span>
                  <span className="material-symbols-outlined text-sm">save</span>
                </button>
             )}
          </div>
        </div>

        <div className="flex space-x-10 border-b-0 overflow-x-auto no-scrollbar">
          {tabs.map((tab) => {
            const tabHrefWithMode = mode === "view" ? `${tab.href}?mode=view` : tab.href;
            const isActive = pathname === tab.href || pathname.includes(tab.href);
            return (
              <Link 
                key={tab.id} 
                href={tabHrefWithMode}
                className={`pb-4 text-sm whitespace-nowrap font-black uppercase tracking-widest transition-all border-b-4 ${
                  isActive 
                    ? "text-primary border-primary" 
                    : "text-slate-400 border-transparent hover:text-slate-600"
                }`}
              >
                {tab.label}
              </Link>
            )
          })}
        </div>
      </div>

      {/* Scrollable Content Canvas */}
      <div className="flex-1 overflow-y-auto p-8 bg-slate-50">
        {children}
      </div>
    </div>
  );
}
