"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { getApiUrl } from "@/utils/api";

import ProfileHeader from "@/components/layout/ProfileHeader";

export default function Families() {
  const [families, setFamilies] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Statuses");
  const [headNameFilter, setHeadNameFilter] = useState("");
  const [headIdFilter, setHeadIdFilter] = useState("");
  const [familyCodeFilter, setFamilyCodeFilter] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [userRole, setUserRole] = useState<string | null>(null);

  useEffect(() => {
    setUserRole(localStorage.getItem("user_role"));
    const fetchFamilies = async () => {
        try {
            const token = localStorage.getItem("access_token");
            if (!token) return;
            const res = await fetch(getApiUrl("/api/families/"), {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setFamilies(data);
            }
        } catch (e) {
            console.error(e);
        } finally {
            setIsLoading(false);
        }
    };
    fetchFamilies();
  }, []);

  const totalFamilies = families.length;
  const approvedFamilies = families.filter(f => f.status === 'APPROVED').length;
  const draftFamilies = families.filter(f => f.status === 'DRAFT').length;
  const rejectedFamilies = families.filter(f => f.status === 'REJECTED' || f.status === 'CORRECTION_REQUIRED').length;

  const normalize = (val: string) => (val || "").replace(/[^a-zA-Z0-9]/g, "").toLowerCase();

  const filteredFamilies = families.filter(f => {
      if ((userRole === "SPHERE_ADMIN" || userRole === "VERIFIER") && f.status === "DRAFT") return false;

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


  const handleExportCSV = () => {
      const headers = ["Family Code,Status,Head Name,Members Count,Created At"];
      const rows = filteredFamilies.map(f => {
          const head = f.members?.find((m: any) => m.is_head);
          const headName = head ? head.full_name : "No Head Assigned";
          return `${f.family_code},${f.status},"${headName}",${f.members?.length || 0},${f.created_at}`;
      });
      const csv = headers.concat(rows).join("\n");
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "families_export.csv";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      toast.success("CSV Export Completed successfully.");
  };

  const getStatusBadge = (status: string) => {
      if(status === 'APPROVED') return <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1"><span className="w-1 h-1 bg-emerald-600 rounded-full"></span> Approved</span>;
      if(status === 'DRAFT') return <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full flex items-center gap-1"><span className="w-1 h-1 bg-amber-600 rounded-full"></span> Draft</span>;
      return <span className="text-[10px] font-bold text-red-800 bg-red-100 px-2 py-0.5 rounded-full flex items-center gap-1"><span className="w-1 h-1 bg-red-600 rounded-full"></span> {status}</span>;
  };

  return (
    <>
      <main className="min-h-screen">
        {/* TopNavBar */}
        <header className="sticky top-0 z-30 flex justify-between items-center w-full px-6 py-3 bg-slate-50/80 dark:bg-slate-950/80 backdrop-blur-md shadow-sm dark:shadow-none font-['Inter'] text-sm">
          <div className="flex items-center gap-4 flex-1">
            <div className="relative w-full max-w-md">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-lg">search</span>
              <input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full bg-surface-container-low border-none rounded-full py-2.5 pl-10 pr-4 focus:ring-2 focus:ring-surface-tint transition-all text-sm" placeholder="Search by Code, Head/Member Name, or CNIC..." type="text"/>
            </div>
          </div>
          <ProfileHeader />
        </header>

        <div className="p-8 space-y-8 max-w-7xl mx-auto">
          {/* Page Header */}
          <div className="flex justify-between items-end">
            <div>
              <nav className="flex items-center gap-2 text-xs text-on-surface-variant mb-2 font-medium">
                <span>Governance</span>
                <span className="material-symbols-outlined text-[10px]">chevron_right</span>
                <span className="text-primary font-bold">Families</span>
              </nav>
              <h2 className="text-3xl font-black text-primary tracking-tight">Families</h2>
              <p className="text-on-surface-variant text-sm mt-1">Operational control center for regional household registry.</p>
            </div>
            {userRole !== "SPHERE_ADMIN" && userRole !== "VERIFIER" && (
              <Link data-testid="dashboard-add-family-btn" href="/families/new" className="bg-gradient-to-r from-primary to-primary-container text-on-primary px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-primary/20 hover:opacity-90 transition-all active:scale-95">
                <span className="material-symbols-outlined text-lg">person_add</span>
                + Add New Family
              </Link>
            )}
          </div>

          {/* Statistics Section */}
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-surface-container-lowest p-6 rounded-2xl shadow-sm border border-transparent hover:border-surface-variant transition-all group">
              <div className="flex justify-between items-start mb-4">
                <div className="p-2 bg-primary-fixed text-on-primary-fixed rounded-lg">
                  <span className="material-symbols-outlined">group</span>
                </div>
                <span className="text-[10px] font-bold text-slate-400 tracking-widest uppercase">Global</span>
              </div>
              <p className="text-slate-500 text-sm font-medium">Total Families</p>
              <h3 className="text-2xl font-black text-primary">{isLoading ? '...' : totalFamilies}</h3>
            </div>
            
            <div className="bg-surface-container-lowest p-6 rounded-2xl shadow-sm border border-transparent hover:border-surface-variant transition-all">
              <div className="flex justify-between items-start mb-4">
                <div className="p-2 bg-green-100 text-green-700 rounded-lg">
                  <span className="material-symbols-outlined">verified</span>
                </div>
                <span className="text-[10px] font-bold text-green-600 tracking-widest uppercase">Valid</span>
              </div>
              <p className="text-slate-500 text-sm font-medium">Approved</p>
              <h3 className="text-2xl font-black text-primary">{isLoading ? '...' : approvedFamilies}</h3>
            </div>

            <div className="bg-surface-container-lowest p-6 rounded-2xl shadow-sm border border-transparent hover:border-surface-variant transition-all">
              <div className="flex justify-between items-start mb-4">
                <div className="p-2 bg-amber-100 text-amber-800 rounded-lg">
                  <span className="material-symbols-outlined">pending_actions</span>
                </div>
              </div>
              <p className="text-slate-500 text-sm font-medium">Drafts</p>
              <h3 className="text-2xl font-black text-primary">{isLoading ? '...' : draftFamilies}</h3>
            </div>

            <div className="bg-surface-container-lowest p-6 rounded-2xl shadow-sm border border-transparent hover:border-surface-variant transition-all">
              <div className="flex justify-between items-start mb-4">
                <div className="p-2 bg-red-100 text-red-800 rounded-lg">
                  <span className="material-symbols-outlined">gpp_bad</span>
                </div>
              </div>
              <p className="text-slate-500 text-sm font-medium">Rejected</p>
              <h3 className="text-2xl font-black text-primary">{isLoading ? '...' : rejectedFamilies}</h3>
            </div>
          </section>

          <section className="bg-surface-container p-1 rounded-2xl">
            <div className="bg-surface-container-lowest rounded-xl p-6 flex flex-wrap lg:flex-nowrap gap-4 items-end">
              <div className="w-full lg:w-48 space-y-2">
                <label className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest ml-1">Status</label>
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="w-full bg-surface-container-low border-none rounded-lg py-2.5 px-3 focus:ring-2 focus:ring-surface-tint text-sm appearance-none font-bold text-primary">
                  <option>All Statuses</option>
                  <option>Approved</option>
                  <option>Draft</option>
                  <option>Rejected</option>
                </select>
              </div>
              <div className="w-full lg:w-48 space-y-2">
                <label className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest ml-1">Head Name</label>
                <input 
                  value={headNameFilter} 
                  onChange={(e) => setHeadNameFilter(e.target.value)} 
                  className="w-full bg-surface-container-low border-none rounded-lg py-2.5 px-3 focus:ring-2 focus:ring-surface-tint text-sm font-bold text-slate-700"
                  placeholder="Filter by Name"
                />
              </div>
              <div className="w-full lg:w-48 space-y-2">
                <label className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest ml-1">Head Doc ID</label>
                <input 
                  value={headIdFilter} 
                  onChange={(e) => setHeadIdFilter(e.target.value)} 
                  className="w-full bg-surface-container-low border-none rounded-lg py-2.5 px-3 focus:ring-2 focus:ring-surface-tint text-sm font-bold text-slate-700"
                  placeholder="Filter by ID/CNIC"
                />
              </div>
              <div className="w-full lg:w-48 space-y-2">
                <label className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest ml-1">Family Code</label>
                <input 
                  value={familyCodeFilter} 
                  onChange={(e) => setFamilyCodeFilter(e.target.value)} 
                  className="w-full bg-surface-container-low border-none rounded-lg py-2.5 px-3 focus:ring-2 focus:ring-surface-tint text-sm font-bold text-slate-700"
                  placeholder="Filter by Code"
                />
              </div>
              <button 
                onClick={() => { 
                  setStatusFilter("All Statuses"); 
                  setHeadNameFilter(""); 
                  setHeadIdFilter(""); 
                  setFamilyCodeFilter(""); 
                  setSearchQuery(""); 
                }}
                className="text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-primary transition-colors pb-3 px-2"
              >
                Clear All
              </button>
            </div>
          </section>

          {/* Search Results & Active Families */}
          <section className="space-y-4">
            <div className="flex items-center justify-between px-2">
              <h4 className="text-sm font-bold text-primary flex items-center gap-2 uppercase tracking-wider">
                <span className="w-1.5 h-4 bg-primary rounded-full"></span>
                Search Results
              </h4>
              <button className="text-xs font-bold text-surface-tint hover:underline" onClick={handleExportCSV}>Export CSV</button>
            </div>
            
            {isLoading ? (
                <div className="text-center py-12 text-slate-400 text-sm font-bold animate-pulse">Synchronizing with registry...</div>
            ) : filteredFamilies.length === 0 ? (
                <div className="text-center py-12 text-slate-400 text-sm font-bold">No families matched your current filters.</div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {filteredFamilies.map((f: any) => {
                        const head = f.members?.find((m: any) => m.is_head);
                        const familyName = f.data?.basics?.family_name || (head ? head.full_name : "Draft Family Cluster");
                        return (
                            <div key={f.id} className="bg-surface-container-lowest p-5 rounded-2xl shadow-sm border border-transparent hover:border-surface-variant transition-all flex flex-col justify-between">
                                <div>
                                    <div className="flex justify-between items-start mb-3">
                                        <span className="text-[10px] font-black text-slate-400 bg-slate-100 px-2 py-0.5 rounded">{f.family_code}</span>
                                        {getStatusBadge(f.status)}
                                    </div>
                                    <h5 className="font-bold text-blue-900 text-base">{familyName}</h5>
                                    <div className="mt-4 space-y-2">
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="text-slate-500">Members</span>
                                            <span className="font-semibold text-blue-900">{f.members?.length || 0} Persons</span>
                                        </div>
                                    </div>
                                </div>
                                 <div className="mt-6 flex gap-2">
                                    <Link data-testid="dashboard-view-family-btn" href={`/families/${f.id}/basics?mode=view`} className="flex-1 text-center py-2 text-xs font-bold bg-surface-container-low text-primary rounded-lg hover:bg-surface-container-high transition-colors">View</Link>
                                    {userRole !== "SPHERE_ADMIN" && userRole !== "VERIFIER" && (
                                      <Link href={`/families/${f.id}/basics?mode=edit`} className="flex-1 text-center py-2 text-xs font-bold border border-outline-variant text-slate-600 rounded-lg hover:bg-slate-50 transition-colors">Edit</Link>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
          </section>

          {/* Bottom Sections (Split View) */}
          <div className={`grid grid-cols-1 ${(userRole === "SPHERE_ADMIN" || userRole === "VERIFIER") ? "lg:grid-cols-1" : "lg:grid-cols-2"} gap-8`}>
            {userRole !== "SPHERE_ADMIN" && userRole !== "VERIFIER" && (
              <section className="space-y-4">
                <div className="flex items-center justify-between px-2">
                  <h4 className="text-sm font-bold text-amber-600 flex items-center gap-2 uppercase tracking-wider">
                    <span className="w-1.5 h-4 bg-amber-400 rounded-full"></span>
                    Draft Families List
                  </h4>
                </div>
                <div className="bg-surface-container-low rounded-2xl p-4 space-y-3 max-h-64 overflow-y-auto">
                  {families.filter(f => f.status === 'DRAFT').slice(0, 5).map((f: any) => (
                      <div key={f.id} className="bg-surface-container-lowest p-4 rounded-xl flex items-center justify-between shadow-sm border-l-4 border-amber-400">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 font-bold text-xs">{f.family_code.slice(-1)}</div>
                          <div>
                            <h6 className="font-bold text-blue-900 text-sm">{f.family_code}</h6>
                            <p className="text-[10px] text-slate-500">Active Pipeline</p>
                          </div>
                        </div>
                        <Link href={`/families/${f.id}/basics?mode=edit`} className="p-2 hover:bg-slate-100 rounded-lg text-slate-400">
                          <span className="material-symbols-outlined text-lg">edit</span>
                        </Link>
                      </div>
                  ))}
                </div>
              </section>
            )}
            
            <section className="space-y-4">
              <div className="flex items-center justify-between px-2">
                <h4 className="text-sm font-bold text-error flex items-center gap-2 uppercase tracking-wider">
                  <span className="w-1.5 h-4 bg-error rounded-full"></span>
                  Rejected Families
                </h4>
              </div>
              <div className="bg-surface-container-low rounded-2xl p-4 space-y-3 max-h-64 overflow-y-auto">
                {families.filter(f => f.status === 'REJECTED').slice(0, 5).map((f: any) => (
                    <div key={f.id} className="bg-error-container/30 p-4 rounded-xl flex items-center justify-between shadow-sm backdrop-blur-sm border border-error-container">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-error-container flex items-center justify-center text-on-error-container">
                          <span className="material-symbols-outlined text-base">error_outline</span>
                        </div>
                        <div>
                          <h6 className="font-bold text-on-error-container text-sm">{f.family_code}</h6>
                          <p className="text-[10px] text-error font-medium">Flagged Flag</p>
                        </div>
                      </div>
                      <Link href={`/families/${f.id}/basics?mode=edit`} className="bg-on-error-container text-white text-[10px] font-bold px-3 py-1.5 rounded-lg hover:bg-error transition-colors">RE-EDIT</Link>
                    </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </main>
    </>
  );
}
