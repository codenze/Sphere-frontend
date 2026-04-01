"use client";
import React, { useState, useEffect } from "react";
import { getApiUrl } from "@/utils/api";
import Link from "next/link";
import { useParams } from "next/navigation";

export function FamilyMembersMatrix() {
  const params = useParams();
  const id = params?.id as string;
   const [members, setMembers] = useState<any[]>([]);
   const [loading, setLoading] = useState(true);
   const [status, setStatus] = useState<string>("DRAFT");

  useEffect(() => {
    if(!id) return;
    const fetchMembers = async () => {
      try {
        const token = localStorage.getItem("access_token");
        const res = await fetch(getApiUrl(`/api/families/${id}`), {
          headers: { Authorization: `Bearer ${token}` }
        });
        if(res.ok) {
           const d = await res.json();
           setMembers(d.members || []);
           setStatus(d.status || "DRAFT");
        }
      } catch (e) {
         console.error("Matrix fetch error:", e);
      } finally {
         setLoading(false);
      }
    };
    fetchMembers();
  }, [id]);

  if(loading) return <div className="p-8 text-center text-slate-500 font-bold">Scanning Nested Entities...</div>;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-100 mb-6">
        <div>
           <h3 className="text-xl font-black text-slate-800">Family Members</h3>
           <p className="text-sm font-semibold text-slate-500">Relational Database Matrix</p>
        </div>
        {status === "DRAFT" && (
          <Link href={`/families/${id}/members/create`} className="bg-primary hover:bg-primary/90 text-white font-bold px-6 py-2 rounded-xl shadow-md transition-all flex items-center gap-2">
             <span className="material-symbols-outlined text-sm">add</span>
             <span>Add Member</span>
          </Link>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="p-4 text-xs font-black tracking-widest text-slate-500 uppercase">Full Name</th>
              <th className="p-4 text-xs font-black tracking-widest text-slate-500 uppercase">Gender</th>
              <th className="p-4 text-xs font-black tracking-widest text-slate-500 uppercase">Age</th>
              <th className="p-4 text-xs font-black tracking-widest text-slate-500 uppercase text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {members.map((m, idx) => {
               const bio = m.data?.bio || {};
               const gender = bio.gender || m.gender || "N/A";
               const dob = bio.dob || m.dob;

               const calculateAge = (d: string) => {
                   if(!d) return "N/A";
                   const bday = new Date(d);
                   const today = new Date();
                   let age = today.getFullYear() - bday.getFullYear();
                   const m_diff = today.getMonth() - bday.getMonth();
                   if (m_diff < 0 || (m_diff === 0 && today.getDate() < bday.getDate())) age--;
                   return (age >= 0) ? age : "N/A";
               };
               return (
               <tr key={idx} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                 <td className="p-4 font-bold text-slate-800">{m.full_name || "N/A"}</td>
                 <td className="p-4 text-sm font-medium text-slate-500">{gender}</td>
                 <td className="p-4 text-sm font-medium text-slate-500">{calculateAge(dob)}</td>
                 <td className="p-4 flex items-center justify-end gap-3 text-sm font-bold">
                   <Link href={`/families/${id}/members/${m.id}/bio`} className="text-amber-600 hover:text-amber-800 bg-amber-50 px-3 py-1.5 rounded-lg flex items-center gap-1 transition-colors">
                      <span className="material-symbols-outlined text-[16px]">person</span> View
                   </Link>
                 </td>
               </tr>
            )})}
            {members.length === 0 && (
                <tr>
                   <td colSpan={4} className="p-12 text-center text-slate-400 font-bold uppercase tracking-widest">No Related Entities Detected</td>
                </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default FamilyMembersMatrix;
