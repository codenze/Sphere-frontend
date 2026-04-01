"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { DynamicFormRenderer } from "@/components/forms/DynamicFormRenderer";
import { adaptSchema } from "@/utils/SchemaAdapter";
import UI_schema from "@/config/UI_schema.json";
import toast from "react-hot-toast";
import { getApiUrl } from "@/utils/api";

export default function CreateFamilyPage() {
  const router = useRouter();
  const [data, setData] = useState<any>({});
  const [isSaving, setIsSaving] = useState(false);

  // Target the 'basics' section of the family schema
  const familySchema = (UI_schema as any).properties.family.properties.tabs.properties.basics;
  const adaptedFields = adaptSchema(familySchema).fields;

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const token = localStorage.getItem("access_token");
      
      const payload = {
        sphere_id: data.sphere_id || "",
        status: "DRAFT",
        data: { basics: data }
      };

      const res = await fetch(getApiUrl("/api/families/"), {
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
      
      const savedNode = await res.json();
      toast.success("Family Node Initialized Successfully");
      router.push(`/families/${savedNode.id}/basics`);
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
              <h3 className="text-2xl font-black text-slate-800 tracking-tight">Mint New Family Node</h3>
              <p className="text-sm font-semibold text-slate-500">Rendered entirely via Master UI Schema Logic.</p>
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
                {isSaving ? "Synchronizing..." : "Initialize Registry Entry"}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-8 mt-12 bg-white p-12 rounded-3xl shadow-sm border border-slate-200/60">
        <div className="flex items-center space-x-3 mb-10">
          <div className="p-2 bg-sky-50 rounded-lg text-sky-600">
            <span className="material-symbols-outlined">family_restroom</span>
          </div>
          <h4 className="font-black text-xl text-slate-800 tracking-tight">Family Basics</h4>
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
