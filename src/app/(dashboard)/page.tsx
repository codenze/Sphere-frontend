"use client";
import React, { useState, useEffect } from "react";
import { getApiUrl } from "@/utils/api";
import Link from "next/link";

export default function Dashboard() {
  const [families, setFamilies] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem("access_token");
      if (!token) return;
      
      const headers = { Authorization: `Bearer ${token}` };
      
      // Fetch Families
      const famRes = await fetch(getApiUrl("/api/families/"), { headers });
      if (famRes.ok) {
          const data = await famRes.json();
          if (Array.isArray(data)) setFamilies(data);
      }
    } catch (e) {
      console.error("Dashboard sync error:", e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const stats = {
    total: families.length,
    approved: families.filter(f => f.status === 'APPROVED').length,
    drafts: families.filter(f => f.status === 'DRAFT').length,
    rejected: families.filter(f => f.status === 'REJECTED' || f.status === 'CORRECTION_REQUIRED').length,
  };

  const recentActivity = [...families]
    .sort((a, b) => new Date(b.updated_at || b.created_at).getTime() - new Date(a.updated_at || a.created_at).getTime())
    .slice(0, 5);

  return (
    <main className="p-8 space-y-8 max-w-7xl mx-auto w-full font-sans">
      {/* Header */}
      <div className="flex justify-between items-end mb-4">
        <div>
          <h2 className="text-2xl font-extrabold text-primary tracking-tight">Unit Overview</h2>
          <p className="text-on-surface-variant text-sm mt-1">Real-time status of family units and Community Sphere compliance.</p>
        </div>
        <button className="flex items-center space-x-2 bg-gradient-to-r from-primary to-primary-container text-white px-5 py-2.5 rounded-xl shadow-lg hover:shadow-xl active:scale-95 transition-all duration-150">
          <span className="material-symbols-outlined">add</span>
          <span className="font-bold text-sm">+ Add New Family</span>
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Families */}
        <div className="bg-surface-container-lowest p-6 rounded-xl shadow-sm border-l-4 border-primary ring-1 ring-slate-100 flex flex-col justify-between">
          <div>
            <p className="text-xs font-bold text-on-surface-variant uppercase tracking-widest mb-1">Total Families</p>
            <h3 className="text-3xl font-black text-primary">{isLoading ? "..." : stats.total}</h3>
          </div>
          <div className="mt-4 flex items-center text-[10px] text-slate-500 font-medium">
            <span className="material-symbols-outlined text-xs mr-1 text-primary">analytics</span>
            Gross Registry Units
          </div>
        </div>

        {/* Approved */}
        <div className="bg-surface-container-lowest p-6 rounded-xl shadow-sm border-l-4 border-green-600 ring-1 ring-slate-100 flex flex-col justify-between">
          <div>
            <p className="text-xs font-bold text-on-surface-variant uppercase tracking-widest mb-1">Approved</p>
            <h3 className="text-3xl font-black text-on-surface">{isLoading ? "..." : stats.approved}</h3>
          </div>
          <div className="mt-4 flex items-center">
            <div className="w-full bg-slate-100 h-1 rounded-full overflow-hidden">
              <div className="bg-green-600 h-full w-[84%]"></div>
            </div>
            <span className="ml-2 text-[10px] font-bold text-slate-600">84%</span>
          </div>
        </div>

        {/* Drafts */}
        <div className="bg-surface-container-lowest p-6 rounded-xl shadow-sm border-l-4 border-tertiary-fixed-dim ring-1 ring-slate-100 flex flex-col justify-between">
          <div>
            <p className="text-xs font-bold text-on-surface-variant uppercase tracking-widest mb-1">Drafts</p>
            <h3 className="text-3xl font-black text-on-surface">{isLoading ? "..." : stats.drafts}</h3>
          </div>
          <div className="mt-4 flex items-center text-[10px] text-slate-500 font-medium">
            <span className="material-symbols-outlined text-xs mr-1">edit_note</span>
            Requires completion
          </div>
        </div>

        {/* Rejected */}
        <div className="bg-surface-container-lowest p-6 rounded-xl shadow-sm border-l-4 border-error ring-1 ring-slate-100 flex flex-col justify-between">
          <div>
            <p className="text-xs font-bold text-on-surface-variant uppercase tracking-widest mb-1 text-error">Rejected</p>
            <h3 className="text-3xl font-black text-on-surface">{isLoading ? "..." : stats.rejected}</h3>
          </div>
          <div className="mt-4 flex items-center text-[10px] text-error font-bold">
            <span className="material-symbols-outlined text-xs mr-1">warning</span>
            Immediate action needed
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="space-y-4">
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-lg font-bold text-primary flex items-center">
            <span className="material-symbols-outlined mr-2">history</span>
            Recent Activity
          </h4>
          <Link href="/families" className="text-xs font-bold text-primary-container hover:underline">View All</Link>
        </div>

        <div className="grid grid-cols-1 gap-3">
          {isLoading ? (
            <div className="py-12 text-center text-sm font-bold text-on-surface-variant animate-pulse uppercase tracking-widest">Synchronizing activity feed...</div>
          ) : recentActivity.length === 0 ? (
            <div className="py-12 text-center text-sm font-bold text-on-surface-variant uppercase tracking-widest">No recent registry updates found.</div>
          ) : (
            recentActivity.map((f: any) => {
              const head = f.members?.find((m: any) => m.is_head);
              const headName = head ? head.full_name : "Unnamed Family";
              const statusColor = f.status === 'APPROVED' ? 'bg-green-100 text-green-800' : f.status === 'REJECTED' ? 'bg-error-container text-on-error-container' : 'bg-tertiary-fixed text-on-tertiary-fixed-variant';

              return (
                <div key={f.id} className="bg-surface-container-lowest rounded-xl p-5 shadow-sm ring-1 ring-slate-100 group hover:ring-primary-fixed transition-all duration-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 rounded-lg bg-surface-container flex items-center justify-center">
                        <span className="material-symbols-outlined text-primary">family_restroom</span>
                      </div>
                      <div>
                        <h5 className="font-bold text-on-surface tracking-tight">{headName}</h5>
                        <p className="text-xs text-on-surface-variant">Modified {new Date(f.updated_at || f.created_at).toLocaleDateString()} • {f.family_code}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-6">
                      <span className={`px-3 py-1 ${statusColor} text-[10px] font-black uppercase tracking-widest rounded-full`}>
                        {f.status}
                      </span>
                      <Link href={`/families/${f.id}/basics?mode=view`} className="p-2 bg-surface-container-low text-primary-container rounded-lg opacity-0 group-hover:opacity-100 transition-opacity">
                        <span className="material-symbols-outlined text-xl">open_in_new</span>
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </main>
  );
}
