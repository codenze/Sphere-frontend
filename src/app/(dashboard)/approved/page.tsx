"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { getApiUrl } from "@/utils/api";
import ProfileHeader from "@/components/layout/ProfileHeader";

export default function Approved() {
  const [families, setFamilies] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Statuses");
  const [headNameFilter, setHeadNameFilter] = useState("");
  const [headIdFilter, setHeadIdFilter] = useState("");
  const [familyCodeFilter, setFamilyCodeFilter] = useState("");

  const fetchFamilies = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem("access_token");
      if (!token) {
        console.warn("No access token found in storage.");
        return;
      }
      const res = await fetch(getApiUrl("/api/families/"), {
          headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) {
            const approved = data.filter((f: any) => f.status === 'APPROVED');
            setFamilies(approved);
          } else {
            console.error("API returned non-array data:", data);
            toast.error("Invalid data format received.");
          }
      } else {
          const err = await res.json().catch(() => ({}));
          console.error("Fetch failed with status:", res.status, err);
          toast.error(`Registry sync failed: ${res.status}`);
      }
    } catch (e) {
      console.error("Fetch exception:", e);
      toast.error("Failed to connect to official registry.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchFamilies();
  }, []);

  const normalize = (val: string) => (val || "").replace(/[^a-zA-Z0-9]/g, "").toLowerCase();

  const filteredFamilies = families.filter(f => {
      const matchStatus = statusFilter === "All Statuses" || f.status.toUpperCase() === statusFilter.toUpperCase();
      const head = f.members?.find((m: any) => m.is_head);
      const hnMatch = !headNameFilter || (head?.full_name || "").toLowerCase().includes(headNameFilter.toLowerCase());
      const headIdVal = normalize(head?.cnic_or_id || head?.data?.bio?.cnic_or_id || "");
      const hiMatch = !headIdFilter || headIdVal.includes(normalize(headIdFilter));
      const fcMatch = !familyCodeFilter || f.family_code.toLowerCase().includes(familyCodeFilter.toLowerCase());

      const searchLower = searchQuery.toLowerCase();
      const searchNormalized = normalize(searchQuery);
      const matchSearch = !searchLower || (
          f.family_code.toLowerCase().includes(searchLower) ||
          (f.data?.basics?.family_name || "").toLowerCase().includes(searchLower) ||
          f.members?.some((m: any) => (
              (m.full_name || "").toLowerCase().includes(searchLower) ||
              normalize(m.cnic_or_id || m.data?.bio?.cnic_or_id || "").includes(searchNormalized)
          ))
      );

      return matchStatus && hnMatch && hiMatch && fcMatch && matchSearch;
  });

  const stats = {
    total: families.length,
    activeSubmissions: Math.round(families.length * 0.8), // Mockup distribution logic for visual
    lastSync: new Date().toLocaleTimeString(),
    avgScore: "98.2%"
  };

  return (
    <main className="flex-1 min-h-screen flex flex-col">
      {/* TopNavBar */}
      <header className="w-full h-16 border-b border-slate-200/20 bg-slate-50 flex justify-between items-center px-6 sticky top-0 z-40">
        <div className="flex items-center gap-4 flex-1">
          <div className="relative w-full max-w-md">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-lg">search</span>
            <input 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-100 border-none rounded-lg text-sm focus:ring-2 focus:ring-primary/20 transition-all outline-none" 
              placeholder="Search approved registry..." 
              type="text"
            />
          </div>
        </div>
        <ProfileHeader />
      </header>

      {/* Content Canvas */}
      <section className="p-8 flex-1 space-y-8 max-w-7xl mx-auto w-full">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <nav className="flex items-center gap-2 text-xs text-slate-400 mb-2 font-bold uppercase tracking-widest">
              <span>Registry</span>
              <span className="material-symbols-outlined text-[10px]">chevron_right</span>
              <span className="text-success font-black">Approved Families</span>
            </nav>
            <h2 className="text-3xl font-black text-on-surface tracking-tight" id="main-heading">Official Community Archive</h2>
             <p className="text-slate-500 mt-2 text-sm font-medium">Review verified community records. These files are finalized and stored in the primary governance database.</p>
          </div>
          <div className="flex items-center gap-3">
             <button className="px-6 py-2.5 bg-surface-container-high text-primary font-bold rounded-xl text-sm flex items-center gap-2 hover:bg-surface-variant transition-all active:scale-95">
                <span className="material-symbols-outlined text-lg">download</span>
                Export Official Report
             </button>
          </div>
        </div>

        {/* Statistics Section */}
        <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">Authenticated Records</p>
            <h3 className="text-2xl font-black text-success">{isLoading ? "..." : stats.total}</h3>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">Active Submissions</p>
            <h3 className="text-2xl font-black text-on-surface">{isLoading ? "..." : stats.activeSubmissions}</h3>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
             <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">Compliance Score</p>
             <h3 className="text-2xl font-black text-primary">{stats.avgScore}</h3>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
             <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">Last Registry Sync</p>
             <h3 className="text-base font-black text-slate-500 uppercase tracking-tight">{stats.lastSync}</h3>
          </div>
        </section>

        {/* Administrative Filters */}
        <section className="bg-surface-container p-1 rounded-2xl shadow-sm">
          <div className="bg-surface-container-lowest rounded-xl p-6 flex flex-wrap lg:flex-nowrap gap-4 items-end">
            <div className="w-full lg:w-64 space-y-2">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Head Name</label>
              <input value={headNameFilter} onChange={(e) => setHeadNameFilter(e.target.value)} className="w-full bg-surface-container-low border-none rounded-lg py-2.5 px-3 focus:ring-2 focus:ring-surface-tint text-sm font-bold text-slate-700" placeholder="Search by Head of House"/>
            </div>
            <div className="w-full lg:w-64 space-y-2">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Identification Number</label>
              <input value={headIdFilter} onChange={(e) => setHeadIdFilter(e.target.value)} className="w-full bg-surface-container-low border-none rounded-lg py-2.5 px-3 focus:ring-2 focus:ring-surface-tint text-sm font-bold text-slate-700" placeholder="CNIC / ID Filter"/>
            </div>
            <div className="w-full lg:w-64 space-y-2">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Family Code</label>
              <input value={familyCodeFilter} onChange={(e) => setFamilyCodeFilter(e.target.value)} className="w-full bg-surface-container-low border-none rounded-lg py-2.5 px-3 focus:ring-2 focus:ring-surface-tint text-sm font-bold text-slate-700" placeholder="System ID Filter"/>
            </div>
            <button onClick={() => { setHeadNameFilter(""); setHeadIdFilter(""); setFamilyCodeFilter(""); setSearchQuery(""); }} className="text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-primary transition-colors pb-3 px-2">Reset Analytics</button>
          </div>
        </section>

        {/* Data Table */}
        <div className="bg-surface-container-lowest rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-wider">Family Code</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-wider">Head of Family</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-wider text-center">Members</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-wider">Archive ID</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {isLoading ? (
                  <tr><td colSpan={5} className="px-6 py-12 text-center text-sm font-bold text-slate-400 animate-pulse">Syncing Official Registry...</td></tr>
                ) : filteredFamilies.length === 0 ? (
                  <tr><td colSpan={5} className="px-6 py-12 text-center text-sm font-bold text-slate-400">No approved records found in this view.</td></tr>
                ) : (
                  filteredFamilies.map((f: any) => {
                    const head = f.members?.find((m: any) => m.is_head);
                    const headName = head ? head.full_name : "N/A";
                    const headInitial = headName.charAt(0);
                    
                    return (
                      <tr key={f.id} className="hover:bg-slate-50 transition-colors group">
                        <td className="px-6 py-5">
                          <span className="font-mono text-xs font-bold text-primary bg-slate-100 px-2 py-1 rounded">{f.family_code}</span>
                        </td>
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-success/10 flex items-center justify-center text-success text-xs font-bold ring-1 ring-success/20">{headInitial}</div>
                            <div>
                               <p className="text-sm font-bold text-on-surface">{headName}</p>
                               <p className="text-[10px] text-slate-500 uppercase tracking-tighter">Verified Entry</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-5 text-center">
                          <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2 py-1 rounded-full">{f.members?.length || 0} Persons</span>
                        </td>
                        <td className="px-6 py-5">
                            <p className="text-xs font-bold text-slate-400 font-mono">REG-{f.id.slice(0,6).toUpperCase()}</p>
                        </td>
                        <td className="px-6 py-5 text-right">
                          <div className="flex justify-end gap-2">
                             <Link href={`/families/${f.id}/basics?mode=view`} className="px-4 py-2 bg-slate-50 text-slate-400 hover:text-primary hover:bg-white border border-slate-200/50 rounded-lg transition-all flex items-center gap-2 text-[11px] font-black uppercase tracking-widest shadow-sm">
                               <span className="material-symbols-outlined text-[16px]">visibility</span>
                               View Profile
                             </Link>
                          </div>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between text-xs text-slate-400 font-bold uppercase tracking-wider px-2 border-t border-slate-50 pt-6">
          <p>Approved records are immutable in this workspace. Use the families master list for status updates.</p>
          <p className="flex items-center gap-2"><span className="material-symbols-outlined text-sm text-success" style={{ fontVariationSettings: "'FILL' 1" }}>verified_user</span> Master Registry Integrity: High</p>
        </div>
      </section>
    </main>
  );
}
