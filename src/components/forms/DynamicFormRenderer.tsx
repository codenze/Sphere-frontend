"use client";
import React, { useState, useEffect } from "react";
import { getApiUrl } from "@/utils/api";
import { InputField, SelectField, TextAreaField, BooleanToggle } from "./FormLibrary";
import { getCountries, getStates, getCities, getSubdivisions, getLocalities } from "@/utils/geoData";
import { useParams } from "next/navigation";

const toBool = (v: any) => {
  if (v === true || v === "true" || v === 1 || v === "1" || v === "yes" || v === "on") return true;
  if (v === false || v === "false" || v === 0 || v === "0" || v === "no" || v === "off" || v === null || v === undefined || v === "") return false;
  return !!v;
};

const vNorm = (v: any) => {
  if (v === true || v === "true" || v === 1 || v === "1" || v === "yes" || v === "on") return "true";
  if (v === false || v === "false" || v === 0 || v === "0" || v === "no" || v === "off" || v === null || v === undefined || v === "") return "false";
  return String(v).toLowerCase().trim();
};

const DATASETS: any = {
  "national_select": ["Pakistan", "International"],
  "language_select": ["Urdu", "English", "Gujarati", "Sindhi", "Punjabi", "Pashto", "Balochi", "Kutchhi", "French", "German", "Arabic", "Other"],
  "ethnicity_select": ["Khoja", "Other"],
  "regional_select": ["ISR", "ICR", "LCR", "UCR", "GR", "HR", "IGR", "YPR"],
  "gender_select": ["Male", "Female", "Other"]
};

export function DynamicFormRenderer({ schema = [], initialData, onChange, rootContext, isReadOnly = false }: any) {
  const [data, setData] = useState<any>(initialData || {});
  const params = useParams();
  const id = params?.id as string;
  const [members, setMembers] = useState<any[]>([]);

  useEffect(() => {
    setData(initialData || {});
  }, [initialData]);

  useEffect(() => {
    const checkRecursive = (fields: any[]): boolean => {
      return fields.some((f: any) => {
        if (f.component === "reference" || f["ui:widget"]?.includes("member")) return true;
        if (f.fields && checkRecursive(f.fields)) return true;
        if (f.item && f.item.fields && checkRecursive(f.item.fields)) return true;
        return false;
      });
    };

    const needsMembers = checkRecursive(schema);
    
    if (needsMembers && id) {
      const fetchMembers = async () => {
        try {
          const token = localStorage.getItem("access_token");
          const res = await fetch(getApiUrl(`/api/families/${id}`), {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (res.ok) {
             const d = await res.json();
             setMembers(d.members || []);
          }
        } catch (e) {
             console.error(e);
        }
      };
      fetchMembers();
    }
  }, [id, schema]);

  const renderField = (field: any, currentData: any, rootCtx: any, prefix: string, onValChange: (v: any) => void, levelFields: any[] = []) => {
    // 1. Visibility Check
    if (field.visibility) {
      const vis = field.visibility;
      const v_f = vis.field;
      const current_v = (currentData[v_f] !== undefined) ? currentData[v_f] : rootCtx?.[v_f];
      
      let isVisible = true;
      const val = vNorm(current_v);
      if (vis.equals !== undefined) {
        isVisible = val === vNorm(vis.equals);
      } else if (vis.notEquals !== undefined) {
        isVisible = val !== vNorm(vis.notEquals);
      }

      if (!isVisible) return null;
    }

    const fieldId = field.id;
    const rawValue = (currentData || {})[fieldId];
    // Force boolean value if the parent node is a toggle/boolean
    const value = Array.isArray(rawValue) ? (rawValue[0] ?? "") : (rawValue ?? "");
    const key = `${prefix}_${fieldId}`;

    const handleSetVal = (v: any) => {
      // Avoid double-nesting arrays. If v is already an array, use it directly.
      const targetVal = (field.type === "array" && !Array.isArray(v)) ? [v].filter(Boolean) : v;
      const patch = { [fieldId]: targetVal } as any;
      
      // Generic cascading reset for all dependent fields at this level
      (levelFields || []).forEach((f: any) => {
        if (f["ui:dependsOn"] === fieldId) {
           patch[f.id] = "";
           // Deep reset: if a field depends on a field that depends on this one
           (levelFields || []).forEach((sf: any) => {
             if (sf["ui:dependsOn"] === f.id) patch[sf.id] = "";
           });
        }
      });
      
      // Legacy compatibility for old residency field names
      if (fieldId === "country") { patch.state = ""; patch.city = ""; patch.area = ""; }
      else if (fieldId === "state") { patch.city = ""; patch.area = ""; }
      else if (fieldId === "city") { patch.area = ""; }
      
      onValChange({ ...currentData, ...patch });
    };

    if (field.fields) {
      const isCard = field["ui:layout"] === "card" || field["ui:component"] === "card" || field["ui:component"] === "card-list";
      const label = field["ui:section"] || field.title || fieldId.replace(/_/g, ' ').replace(/\b\w/g, (l: any) => l.toUpperCase());
      
      const shouldShift = (fieldId !== "fields" && fieldId !== "root");
      const subData = shouldShift ? (currentData[fieldId] || {}) : currentData;
      
      return (
        <div key={key} className={`col-span-full ${isCard ? "bg-white border border-slate-200 p-6 rounded-2xl shadow-sm space-y-6" : "space-y-6"}`}>
          {label && (
            <div className="border-b border-slate-100 pb-2">
              <h4 className="text-sm font-black text-slate-800 uppercase tracking-widest">{label}</h4>
            </div>
          )}
          <div className={field["ui:layout"] === "grid" ? "grid grid-cols-1 md:grid-cols-2 gap-6" : "space-y-6"}>
            {field.fields.map((sf: any) => renderField(sf, subData, rootCtx || currentData, key, (newSub: any) => {
               if (shouldShift) handleSetVal(newSub);
               else onValChange(newSub);
            }, field.fields))}
          </div>
        </div>
      );
    }

    // Resolve Options
    const widget = field["ui:widget"] || field.widget || "";
    let options: string[] = field.props?.options || field["ui:props"]?.options || field.enum || DATASETS[widget] || [];
    let ds = field.props?.dataSource || field["ui:props"]?.dataSource || field["ui:dataSource"];
    
    if (!ds) {
       if (widget === "geo_country_select") ds = "GEO_DATA.countries";
       else if (widget === "geo_state_select" || (widget === "geo_select" && fieldId === "state_province")) ds = "GEO_DATA.states";
       else if (widget === "geo_city_select" || (widget === "geo_select" && fieldId === "city_district")) ds = "GEO_DATA.cities";
       else if (widget === "geo_area_select" || (widget === "geo_select" && fieldId === "subdivision")) ds = "GEO_DATA.subdivisions";
       else if (widget === "geo_select" && fieldId === "locality") ds = "GEO_DATA.localities";
    }

    if (ds === "GEO_DATA.countries" || ds?.includes("countries")) options = getCountries();
    else if (ds === "GEO_DATA.states" || ds?.includes("states")) options = getStates(currentData.country || rootCtx?.country || "Pakistan");
    else if (ds === "GEO_DATA.cities" || ds?.includes("cities")) options = getCities(currentData.country || rootCtx?.country || "Pakistan", currentData.state_province || currentData.state || rootCtx?.state_province || rootCtx?.state);
    else if (ds === "GEO_DATA.subdivisions" || ds?.includes("areas") || ds?.includes("subdivisions")) options = getSubdivisions(currentData.country || rootCtx?.country || "Pakistan", currentData.state_province || currentData.state || rootCtx?.state_province || rootCtx?.state, currentData.city_district || currentData.city || rootCtx?.city_district || rootCtx?.city);
    else if (ds === "GEO_DATA.localities" || ds?.includes("localities")) options = getLocalities(currentData.country || rootCtx?.country || "Pakistan", currentData.state_province || currentData.state || rootCtx?.state_province || rootCtx?.state, currentData.city_district || currentData.city || rootCtx?.city_district || rootCtx?.city, currentData.subdivision || rootCtx?.subdivision);

    const label = field.title || field["ui:section"] || fieldId.replace(/_/g, ' ').replace(/\b\w/g, (l: any) => l.toUpperCase());
    const help = field["ui:help"];

    // Handle Calculated or Age Fields
    if (fieldId === "age" || field.component === "calculated" || widget === "calculated") {
       let calcVal: any = "N/A";
       if (fieldId === "age") {
          const dobStr = currentData.dob || rootCtx?.bio?.dob || rootCtx?.dob;
          if (dobStr) {
             const birthDate = new Date(dobStr);
             const today = new Date();
             let age = today.getFullYear() - birthDate.getFullYear();
             const m = today.getMonth() - birthDate.getMonth();
             if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--;
             calcVal = (age >= 0) ? age : "N/A";
          }
       } else if (fieldId === "bmi") {
          const h = Number(currentData.height_cm || rootCtx?.health?.vitals?.height_cm || rootCtx?.height_cm);
          const w = Number(currentData.weight_kg || rootCtx?.health?.vitals?.weight_kg || rootCtx?.weight_kg);
          if (h > 0) calcVal = (w / Math.pow(h/100, 2)).toFixed(2);
       }
       return (
         <div key={key} className="bg-slate-50 border border-slate-200 p-4 rounded-xl flex justify-between items-center shadow-inner">
            <span className="text-xs font-black text-slate-500 tracking-widest uppercase">{label}</span>
            <span className="text-lg font-black text-slate-800">{calcVal}</span>
         </div>
       );
    }

    switch (field.component) {
      case "text":
        return <InputField key={key} label={label} help={help} value={value} disabled={isReadOnly} onChange={(e: any) => handleSetVal(e.target.value)} />;
      case "number":
      case "year":
      case "month":
      case "select-year":
        return <InputField key={key} type="number" label={label} help={help} value={value} disabled={isReadOnly} onChange={(e: any) => handleSetVal(e.target.value)} />;
      case "date":
        return <InputField key={key} type="date" label={label} help={help} value={value} disabled={isReadOnly} onChange={(e: any) => handleSetVal(e.target.value)} />;
      case "email":
        return <InputField key={key} type="email" label={label} help={help} value={value} disabled={isReadOnly} onChange={(e: any) => handleSetVal(e.target.value)} />;
      case "textarea":
        return <TextAreaField key={key} label={label} help={help} value={value} disabled={isReadOnly} onChange={(e: any) => handleSetVal(e.target.value)} />;
      case "boolean":
      case "toggle":
        return <BooleanToggle key={key} label={label} help={help} value={toBool(value)} disabled={isReadOnly} onChange={handleSetVal} />;
      case "select":
        return <SelectField key={key} label={label} help={help} value={value} options={options} disabled={isReadOnly} onChange={(e: any) => handleSetVal(e.target.value)} />;
      case "reference":
        return (
          <div key={key} className="space-y-2">
            <label className="text-xs font-black uppercase text-slate-500 tracking-widest pl-1 flex items-center gap-2">
              {label}
              {help && <span title={help} className="material-symbols-outlined text-[14px] cursor-help text-slate-400">info</span>}
            </label>
            <select 
              disabled={isReadOnly}
              className={`w-full ${isReadOnly ? "bg-slate-50 cursor-not-allowed opacity-70" : "bg-white"} border border-slate-200 rounded-xl p-3 text-sm font-bold text-slate-800 focus:ring-2 focus:ring-primary outline-none transition-all shadow-sm`}
              value={value}
              onChange={(e: any) => handleSetVal(e.target.value)}
            >
              <option value="">Select Record</option>
              {members.map((m: any) => (
                <option key={m.id} value={m.id}>{m.full_name} ({m.id.split('-')[0]})</option>
              ))}
            </select>
          </div>
        );
      case "array":
        return <ArrayRenderer key={key} field={field} data={currentData} updateData={handleSetVal} members={members} renderField={renderField} isReadOnly={isReadOnly} />;
      default:
        return null;
    }
  };

  const handleRootChange = (newData: any) => {
    setData(newData);
    if (onChange) onChange(newData);
  };

  return (
    <div className="space-y-8 bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
      <div className="grid grid-cols-1 gap-8">
        {schema.map((f: any) => renderField(f, data, rootContext, "root", handleRootChange, schema))}
      </div>
    </div>
  );
}

function ArrayRenderer({ field, data, updateData, members, renderField, isReadOnly }: any) {
   const rawRecords = data[field.id];
   const records = Array.isArray(rawRecords) ? rawRecords : [];
   const label = field["ui:section"] || field.title || field.id.replace(/_/g, ' ').replace(/\b\w/g, (l: any) => l.toUpperCase());
   const addButtonLabel = field["ui:addButtonLabel"] || `Add ${label}`;

   const addRecord = (e: React.MouseEvent) => {
      e.stopPropagation();
      const isObj = field.item && (field.item.type === "object" || (field.item.fields && field.item.fields.length > 0));
      const newRec = isObj ? {} : "";
      updateData([...records, newRec]);
   };
   
   const removeRecord = (e: React.MouseEvent, idx: number) => {
      e.stopPropagation();
      const arr = [...records];
      arr.splice(idx, 1);
      updateData(arr);
   };

   const updateRecord = (idx: number, val: any) => {
      const arr = [...records];
      arr[idx] = val;
      updateData(arr);
   };

   return (
     <div className="col-span-full space-y-4 pt-6 border-t border-slate-100">
        <div className="flex justify-between items-center">
            <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest">{label}</h4>
            {!isReadOnly && (
              <button 
                type="button"
                onClick={addRecord} 
                className="bg-primary text-white text-[10px] font-black px-4 py-2 rounded-lg shadow-sm hover:bg-primary/90 transition-all uppercase tracking-widest"
              >
                + {addButtonLabel}
              </button>
            )}
        </div>
        
        {records.map((rec: any, idx: number) => {
            if (!field.item) return null;
            const cardTitleKey = field.item["ui:cardTitle"] || "name";
            const recTitle = rec[cardTitleKey] || `Entry #${idx + 1}`;
            const subKey = `arr_${field.id}_${idx}`;

            return (
              <div key={idx} className="p-8 bg-slate-50/50 border border-slate-200 rounded-3xl relative shadow-sm transition-all hover:border-primary/20">
                  {!isReadOnly && (
                    <button 
                      type="button"
                      onClick={(e) => removeRecord(e, idx)} 
                      className="absolute top-6 right-6 text-slate-300 hover:text-red-500 transition-colors"
                    >
                      <span className="material-symbols-outlined text-[20px]">delete</span>
                    </button>
                  )}
                  
                  <h5 className="text-xs font-black text-slate-600 mb-8 flex items-center gap-2 uppercase tracking-widest">
                    <span className="w-2 h-2 bg-primary rounded-full"></span>
                    {recTitle}
                  </h5>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {field.item.fields ? (
                       field.item.fields.map((sf: any) => {
                          return renderField(sf, rec, data, subKey, (newRecVal: any) => updateRecord(idx, newRecVal), field.item.fields);
                       })
                     ) : (
                        <InputField label={label} value={rec} disabled={isReadOnly} onChange={(e: any) => updateRecord(idx, e.target.value)} />
                     )}
                  </div>
              </div>
            );
        })}

        {records.length === 0 && (
            <div 
              onClick={isReadOnly ? undefined : addRecord} 
              className={`w-full text-center py-16 border-2 border-dashed border-slate-200 rounded-3xl ${isReadOnly ? "cursor-not-allowed opacity-50" : "cursor-pointer hover:border-primary/50 hover:bg-primary/5"} transition-all group`}
            >
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest group-hover:text-primary transition-colors">
                  {isReadOnly ? `No ${label} records reported` : `Tap to add first ${label} record`}
                </span>
            </div>
        )}
     </div>
   );
}
