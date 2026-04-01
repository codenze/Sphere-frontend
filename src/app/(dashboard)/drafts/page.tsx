"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { getApiUrl } from "@/utils/api";
import ProfileHeader from "@/components/layout/ProfileHeader";

export default function Drafts() {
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
            // Filter only Draft-related families
            const drafts = data.filter((f: any) => f.status === 'DRAFT' || f.status === 'REJECTED' || f.status === 'CORRECTION_REQUIRED');
            setFamilies(drafts);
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
      toast.error("Failed to connect to draft registry.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchFamilies();
  }, []);

  const deleteDraft = async (id: string) => {
    if(!confirm("Are you sure you want to permanently purge this draft?")) return;
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`http://localhost:8000/api/families/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        toast.success("Draft purged successfully.");
        fetchFamilies();
      } else {
        toast.error("Failed to delete draft.");
      }
    } catch (e) {
      toast.error("Deletion error.");
    }
  };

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
    rejected: families.filter(f => f.status === 'REJECTED').length,
    incomplete: families.filter(f => f.members?.length === 0).length,
    modifiedToday: families.filter(f => {
      const today = new Date().toISOString().split('T')[0];
      return (f.updated_at || "").startsWith(today);
    }).length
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
              placeholder="Search draft registry..." 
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
              <span className="text-primary">Draft Families</span>
            </nav>
            <h2 className="text-3xl font-black text-primary tracking-tight">Draft Families List</h2>
            <p className="text-slate-500 mt-2 text-sm font-medium">Review and finalize incomplete family records before official governance submission.</p>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/families/new" className="px-6 py-2.5 bg-gradient-to-r from-primary to-primary-container text-white font-bold rounded-xl text-sm flex items-center gap-2 shadow-lg shadow-primary/20 hover:opacity-90 transition-all active:scale-95">
              <span className="material-symbols-outlined text-lg">person_add</span>
              New Family Draft
            </Link>
          </div>
        </div>

        {/* Statistics Section */}
        <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-surface-container-lowest p-6 rounded-2xl shadow-sm border border-transparent">
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">Total Drafts</p>
            <h3 className="text-2xl font-black text-primary">{isLoading ? "..." : stats.total}</h3>
          </div>
          <div className="bg-surface-container-lowest p-6 rounded-2xl shadow-sm border border-transparent">
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">Rejected</p>
            <h3 className="text-2xl font-black text-error">{isLoading ? "..." : stats.rejected}</h3>
          </div>
          <div className="bg-surface-container-lowest p-6 rounded-2xl shadow-sm border border-transparent">
             <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">Incomplete</p>
             <h3 className="text-2xl font-black text-amber-600">{isLoading ? "..." : stats.incomplete}</h3>
          </div>
          <div className="bg-surface-container-lowest p-6 rounded-2xl shadow-sm border border-transparent">
             <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">Modified Today</p>
             <h3 className="text-2xl font-black text-primary">{isLoading ? "..." : stats.modifiedToday}</h3>
          </div>
        </section>

        {/* Administrative Filters */}
        <section className="bg-surface-container p-1 rounded-2xl shadow-sm">
          <div className="bg-surface-container-lowest rounded-xl p-6 flex flex-wrap lg:flex-nowrap gap-4 items-end">
            <div className="w-full lg:w-48 space-y-2">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Status</label>
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="w-full bg-surface-container-low border-none rounded-lg py-2.5 px-3 focus:ring-2 focus:ring-surface-tint text-sm appearance-none font-bold text-primary">
                <option>All Statuses</option>
                <option>Draft</option>
                <option>Rejected</option>
              </select>
            </div>
            <div className="w-full lg:w-48 space-y-2">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Head Name</label>
              <input value={headNameFilter} onChange={(e) => setHeadNameFilter(e.target.value)} className="w-full bg-surface-container-low border-none rounded-lg py-2.5 px-3 focus:ring-2 focus:ring-surface-tint text-sm font-bold text-slate-700" placeholder="Filter by Name"/>
            </div>
            <div className="w-full lg:w-48 space-y-2">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Head Doc ID</label>
              <input value={headIdFilter} onChange={(e) => setHeadIdFilter(e.target.value)} className="w-full bg-surface-container-low border-none rounded-lg py-2.5 px-3 focus:ring-2 focus:ring-surface-tint text-sm font-bold text-slate-700" placeholder="Filter by ID/CNIC"/>
            </div>
            <div className="w-full lg:w-48 space-y-2">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Family Code</label>
              <input value={familyCodeFilter} onChange={(e) => setFamilyCodeFilter(e.target.value)} className="w-full bg-surface-container-low border-none rounded-lg py-2.5 px-3 focus:ring-2 focus:ring-surface-tint text-sm font-bold text-slate-700" placeholder="Filter by Code"/>
            </div>
            <button onClick={() => { setStatusFilter("All Statuses"); setHeadNameFilter(""); setHeadIdFilter(""); setFamilyCodeFilter(""); setSearchQuery(""); }} className="text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-primary transition-colors pb-3 px-2">Clear All</button>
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
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-wider text-right">Draft Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {isLoading ? (
                  <tr><td colSpan={5} className="px-6 py-12 text-center text-sm font-bold text-slate-400 animate-pulse">Syncing with registry...</td></tr>
                ) : filteredFamilies.length === 0 ? (
                  <tr><td colSpan={5} className="px-6 py-12 text-center text-sm font-bold text-slate-400">No matching drafts found.</td></tr>
                ) : (
                  filteredFamilies.map((f: any) => {
                    const head = f.members?.find((m: any) => m.is_head);
                    const headName = head ? head.full_name : "Pending Assignment";
                    const headInitial = headName.charAt(0);
                    
                    return (
                      <tr key={f.id} className="hover:bg-slate-50 transition-colors group">
                        <td className="px-6 py-5">
                          <span className="font-mono text-xs font-bold text-primary bg-slate-100 px-2 py-1 rounded">{f.family_code}</span>
                        </td>
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 text-xs font-bold">{headInitial}</div>
                            <span className="text-sm font-bold text-blue-900">{headName}</span>
                          </div>
                        </td>
                        <td className="px-6 py-5 text-center">
                          <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2 py-1 rounded-full">{f.members?.length || 0} Persons</span>
                        </td>
                        <td className="px-6 py-5">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 w-fit ${f.status === 'REJECTED' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>
                            <span className={`w-1 h-1 rounded-full ${f.status === 'REJECTED' ? 'bg-red-600' : 'bg-amber-600'}`}></span>
                            {f.status}
                          </span>
                        </td>
                        <td className="px-6 py-5 text-right">
                          <div className="flex justify-end gap-2">
                             <Link href={`/families/${f.id}/basics?mode=view`} className="p-2 text-slate-400 hover:bg-slate-100 rounded-lg transition-colors" title="View Details">
                               <span className="material-symbols-outlined text-lg">visibility</span>
                             </Link>
                             <Link href={`/families/${f.id}/basics?mode=edit`} className="p-2 text-primary hover:bg-primary/10 rounded-lg transition-colors" title="Continue Editing">
                               <span className="material-symbols-outlined text-lg">edit</span>
                             </Link>
                             <button onClick={() => deleteDraft(f.id)} className="p-2 text-error hover:bg-error-container/30 rounded-lg transition-colors" title="Purge Draft">
                               <span className="material-symbols-outlined text-lg">delete</span>
                             </button>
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

        <div className="mt-4 flex items-center justify-between text-xs text-slate-400 font-bold uppercase tracking-wider px-2">
          <p>Draft registry auto-purges incomplete records after 30 days of inactivity.</p>
          <p>Governance Level: Restricted</p>
        </div>
      </section>
    </main>
  );
}
