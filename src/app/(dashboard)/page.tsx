"use client";
import React, { useState, useEffect } from "react";
import { getApiUrl } from "@/utils/api";
import Link from "next/link";
import ProfileHeader from "@/components/layout/ProfileHeader";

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
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-black text-primary tracking-tight">Registry Oversight</h2>
          <p className="text-slate-500 text-sm font-medium mt-1">Real-time governance metrics and recent household activity.</p>
        </div>
        <div className="flex items-center gap-4">
          <ProfileHeader />
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Families */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 ring-1 ring-slate-100/50">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Total Families</p>
          <h3 className="text-3xl font-black text-primary">{isLoading ? "..." : stats.total}</h3>
          <div className="mt-4 flex items-center text-[10px] text-slate-400 font-bold uppercase tracking-tighter">
            <span className="material-symbols-outlined text-xs mr-1 text-primary">analytics</span>
            Gross Registry Units
          </div>
        </div>

        {/* Approved */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 ring-1 ring-slate-100/50">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Approved</p>
          <h3 className="text-3xl font-black text-success">{isLoading ? "..." : stats.approved}</h3>
          <div className="mt-4 flex items-center text-[10px] text-success font-bold uppercase tracking-tighter">
            <span className="material-symbols-outlined text-xs mr-1">verified_user</span>
            Authenticated entries
          </div>
        </div>

        {/* Drafts */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 ring-1 ring-slate-100/50">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Drafts</p>
          <h3 className="text-3xl font-black text-amber-600">{isLoading ? "..." : stats.drafts}</h3>
          <div className="mt-4 flex items-center text-[10px] text-amber-600 font-bold uppercase tracking-tighter">
            <span className="material-symbols-outlined text-xs mr-1">pending_actions</span>
            Incomplete records
          </div>
        </div>

        {/* Rejected */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 ring-1 ring-slate-100/50">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Rejected</p>
          <h3 className="text-3xl font-black text-error">{isLoading ? "..." : stats.rejected}</h3>
          <div className="mt-4 flex items-center text-[10px] text-error font-bold uppercase tracking-tighter">
            <span className="material-symbols-outlined text-xs mr-1">report_problem</span>
            Requires correction
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <h4 className="text-lg font-black text-on-surface flex items-center">
            <span className="material-symbols-outlined mr-2 text-primary">history</span>
            Recent Activity
          </h4>
          <Link href="/families" className="text-[10px] font-black text-primary uppercase tracking-widest hover:underline">View Master Registry</Link>
        </div>

        <div className="grid grid-cols-1 gap-3">
          {isLoading ? (
            <div className="py-12 text-center text-sm font-bold text-slate-300 animate-pulse uppercase tracking-widest">Synchronizing activity feed...</div>
          ) : recentActivity.length === 0 ? (
            <div className="py-12 text-center text-sm font-bold text-slate-300 uppercase tracking-widest">No recent registry updates found.</div>
          ) : (
            recentActivity.map((f: any) => {
              const head = f.members?.find((m: any) => m.is_head);
              const headName = head ? head.full_name : "Unnamed Family";
              const statusColor = f.status === 'APPROVED' ? 'text-success' : f.status === 'REJECTED' ? 'text-error' : 'text-amber-600';

              return (
                <div key={f.id} className="bg-white rounded-xl p-4 shadow-sm border border-slate-50 flex items-center justify-between group hover:border-primary/20 transition-all">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-primary font-bold shadow-inner">
                      {headName.charAt(0)}
                    </div>
                    <div>
                      <h5 className="text-sm font-bold text-on-surface tracking-tight">{headName}</h5>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">
                        Updated {new Date(f.updated_at || f.created_at).toLocaleDateString()} • {f.family_code}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-1 bg-slate-50 rounded-md ${statusColor}`}>
                      {f.status}
                    </span>
                    <Link href={`/families/${f.id}/basics?mode=view`} className="p-2 text-slate-300 hover:text-primary transition-colors">
                      <span className="material-symbols-outlined">open_in_new</span>
                    </Link>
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
