"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import ProfileHeader from "@/components/layout/ProfileHeader";

export default function Submitted() {
  const [families, setFamilies] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [headNameFilter, setHeadNameFilter] = useState("");
  const [headIdFilter, setHeadIdFilter] = useState("");
  const [familyCodeFilter, setFamilyCodeFilter] = useState("");

  const [userRole, setUserRole] = useState<string | null>(null);

  const fetchFamilies = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem("access_token");
      if (!token) return;
      
      const res = await fetch("http://127.0.0.1:8000/api/families/", {
          headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) {
            const submitted = data.filter((f: any) => f.status === 'SUBMITTED');
            setFamilies(submitted);
          }
      }
    } catch (e) {
      console.error("Fetch exception:", e);
      toast.error("Failed to connect to official registry.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const role = localStorage.getItem("user_role");
    setUserRole(role);
    fetchFamilies();
  }, []);

  const normalize = (val: string) => (val || "").replace(/[^a-zA-Z0-9]/g, "").toLowerCase();

  const filteredFamilies = families.filter(f => {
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

      return hnMatch && hiMatch && fcMatch && matchSearch;
  });

  return (
    <main className="flex-1 min-h-screen flex flex-col">
      <header className="w-full h-16 border-b border-slate-200/20 bg-slate-50 flex justify-between items-center px-6 sticky top-0 z-40">
        <div className="flex items-center gap-4 flex-1">
          <div className="relative w-full max-w-md">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-lg">search</span>
            <input 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-100 border-none rounded-lg text-sm focus:ring-2 focus:ring-primary/20 transition-all outline-none" 
              placeholder="Search pending submissions..." 
              type="text"
            />
          </div>
        </div>
        <ProfileHeader />
      </header>

      <section className="p-8 flex-1 space-y-8 max-w-7xl mx-auto w-full">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <nav className="flex items-center gap-2 text-xs text-slate-400 mb-2 font-bold uppercase tracking-widest">
              <span>Registry</span>
              <span className="material-symbols-outlined text-[10px]">chevron_right</span>
              <span className="text-primary font-black">Pending Approval</span>
            </nav>
            <h2 className="text-3xl font-black text-on-surface tracking-tight">Review Submissions</h2>
             <p className="text-slate-500 mt-2 text-sm font-medium">Evaluate household records submitted by field coordinators for official registration.</p>
          </div>
        </div>

        <section className="bg-surface-container p-1 rounded-2xl shadow-sm">
          <div className="bg-surface-container-lowest rounded-xl p-6 flex flex-wrap lg:flex-nowrap gap-4 items-end">
            <div className="w-full lg:w-64 space-y-2">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Head Name</label>
              <input value={headNameFilter} onChange={(e) => setHeadNameFilter(e.target.value)} className="w-full bg-surface-container-low border-none rounded-lg py-2.5 px-3 focus:ring-2 focus:ring-surface-tint text-sm font-bold text-slate-700" placeholder="Search by Name"/>
            </div>
            <div className="w-full lg:w-64 space-y-2">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Family Code</label>
              <input value={familyCodeFilter} onChange={(e) => setFamilyCodeFilter(e.target.value)} className="w-full bg-surface-container-low border-none rounded-lg py-2.5 px-3 focus:ring-2 focus:ring-surface-tint text-sm font-bold text-slate-700" placeholder="System ID Filter"/>
            </div>
            <button onClick={() => { setHeadNameFilter(""); setHeadIdFilter(""); setFamilyCodeFilter(""); setSearchQuery(""); }} className="text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-primary transition-colors pb-3 px-2">Reset</button>
          </div>
        </section>

        <div className="bg-surface-container-lowest rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-wider">Family Code</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-wider">Head of Family</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-wider text-center">Members</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {isLoading ? (
                  <tr><td colSpan={4} className="px-6 py-12 text-center text-sm font-bold text-slate-400 animate-pulse">Syncing Official Registry...</td></tr>
                ) : filteredFamilies.length === 0 ? (
                  <tr><td colSpan={4} className="px-6 py-12 text-center text-sm font-bold text-slate-400">No pending submissions found.</td></tr>
                ) : (
                  filteredFamilies.map((f: any) => {
                    const head = f.members?.find((m: any) => m.is_head);
                    const headName = head ? head.full_name : "N/A";
                    
                    return (
                      <tr key={f.id} className="hover:bg-slate-50 transition-colors group">
                        <td className="px-6 py-5">
                          <span className="font-mono text-xs font-bold text-primary bg-slate-100 px-2 py-1 rounded">{f.family_code}</span>
                        </td>
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold ring-1 ring-primary/20">{headName.charAt(0)}</div>
                            <div>
                               <p className="text-sm font-bold text-on-surface">{headName}</p>
                               <p className="text-[10px] text-slate-500 uppercase tracking-tighter">Pending Approval</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-5 text-center">
                          <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2 py-1 rounded-full">{f.members?.length || 0} Persons</span>
                        </td>
                        <td className="px-6 py-5 text-right">
                          <Link href={`/families/${f.id}/basics?mode=view`} className="px-4 py-2 bg-primary text-white hover:bg-primary-container hover:text-primary rounded-lg transition-all inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-widest shadow-sm">
                            <span className="material-symbols-outlined text-[16px]">{userRole === "COORDINATOR" ? 'visibility' : 'rule'}</span>
                            {userRole === "COORDINATOR" ? 'View Details' : 'Review & Approve'}
                          </Link>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </main>
  );
}
