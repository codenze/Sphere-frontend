"use client";
import React, { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { DynamicFormRenderer } from "@/components/forms/DynamicFormRenderer";
import { adaptSchema } from "@/utils/SchemaAdapter";
import UI_schema from "@/config/UI_schema.json";
import toast from "react-hot-toast";
import { getApiUrl } from "@/utils/api";

export default function CreateMemberPage() {
  const router = useRouter();
  const params = useParams();
  const familyId = params?.id as string;
  const [data, setData] = useState<any>({});
  const [isSaving, setIsSaving] = useState(false);

  // Target the 'bio' section of the member schema for initial creation
  const memberBioSchema = (UI_schema as any).properties.member.properties.bio;
  const adaptedFields = adaptSchema(memberBioSchema).fields;

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const token = localStorage.getItem("access_token");
      
      const payload = {
        is_head: data.is_head || false,
        full_name: `${data.first_name || ""} ${data.last_name || ""}`.trim(),
        cnic_or_id: data.cnic_or_id || "",
        dob: data.dob || null,
        gender: data.gender || "N/A",
        data: { bio: data }
      };

      const res = await fetch(getApiUrl(`/api/families/${familyId}/members/`), {
        method: "POST",
        headers: { 
          "Content-Type": "application/json", 
          "Authorization": `Bearer ${token}` 
        },
        body: JSON.stringify(payload)
      });
      
      if (!res.ok) {
        const errData = await res.json().catch(() => ({ detail: "Unknown server error" }));
        throw new Error(errData.detail || "Creation Failed");
      }
      
      const savedMember = await res.json();
      toast.success("Member Registry Entry Initialized");
      router.push(`/families/${familyId}/members/${savedMember.id}/bio`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Pipeline failure while mapping entity.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50/50 pb-20">
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-8 py-8">
          <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <div>
              <h3 className="text-2xl font-black text-slate-800 tracking-tight">Initialize Member Entity</h3>
              <p className="text-sm font-semibold text-slate-500">Family ID: <span className="font-mono text-primary">{familyId}</span></p>
            </div>
            <div className="flex space-x-4">
              <button 
                onClick={() => router.back()} 
                className="px-6 py-2.5 text-sm font-bold text-slate-500 hover:text-slate-800 transition-colors"
              >
                Abort
              </button>
              <button 
                onClick={handleSave} 
                disabled={isSaving} 
                className="bg-primary hover:scale-[1.02] text-white font-black px-10 py-3 rounded-2xl shadow-xl transition-all active:scale-95 disabled:opacity-50"
              >
                {isSaving ? "Synchronizing..." : "Create Member Node"}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-8 mt-12 bg-white p-12 rounded-3xl shadow-sm border border-slate-200/60">
        <div className="flex items-center space-x-3 mb-10">
          <div className="p-2 bg-emerald-50 rounded-lg text-emerald-600">
            <span className="material-symbols-outlined">person_add</span>
          </div>
          <h4 className="font-black text-xl text-slate-800 tracking-tight">Member Bio (Initial Setup)</h4>
        </div>

        <DynamicFormRenderer 
          schema={adaptedFields} 
          initialData={data} 
          onChange={setData} 
        />
      </div>
    </main>
  );
}
