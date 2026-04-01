"use client";
import React from 'react';

export function InputField({ label, required, value, onChange, type="text", placeholder, disabled }: any) {
  return (
    <div className={`space-y-2 ${disabled ? "opacity-70" : ""}`}>
      <label className="text-xs font-black uppercase text-slate-500 tracking-widest pl-1">
        {label} {required && <span className="text-error">*</span>}
      </label>
      <input 
        type={type}
        disabled={disabled}
        className={`w-full ${disabled ? "bg-slate-50 cursor-not-allowed" : "bg-white"} border border-slate-200 focus:ring-2 focus:ring-primary focus:border-transparent rounded-xl p-3 text-sm font-bold text-slate-800 transition-all shadow-sm`}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
      />
    </div>
  )
}

export function SelectField({ label, required, value, onChange, options, disabled }: any) {
  return (
    <div className={`space-y-2 ${disabled ? "opacity-70" : ""}`}>
      <label className="text-xs font-black uppercase text-slate-500 tracking-widest pl-1">
        {label} {required && <span className="text-error">*</span>}
      </label>
      <select 
        disabled={disabled}
        className={`w-full ${disabled ? "bg-slate-50 cursor-not-allowed" : "bg-white"} border border-slate-200 focus:ring-2 focus:ring-primary focus:border-transparent rounded-xl p-3 text-sm font-bold text-slate-800 appearance-none shadow-sm cursor-pointer`}
        value={value}
        onChange={onChange}
      >
        <option disabled value="">Select {label}</option>
        {options.map((opt: string) => <option key={opt} value={opt}>{opt}</option>)}
      </select>
    </div>
  )
}

export function TextAreaField({ label, value, onChange, placeholder, disabled }: any) {
  return (
    <div className={`space-y-2 ${disabled ? "opacity-70" : ""}`}>
      <label className="text-xs font-black uppercase text-slate-500 tracking-widest pl-1">{label}</label>
      <textarea 
        disabled={disabled}
        className={`w-full ${disabled ? "bg-slate-50 cursor-not-allowed" : "bg-white"} border border-slate-200 focus:ring-2 focus:ring-primary focus:border-transparent rounded-xl p-3 text-sm font-bold text-slate-800 transition-all shadow-sm`}
        rows={4}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
      ></textarea>
    </div>
  )
}

export function BooleanToggle({ label, value, onChange, disabled }: any) {
  const isChecked = value === true || value === "true" || value === 1 || value === "1" || value === "yes" || value === "on";
  
  return (
    <div 
      className={`flex items-center justify-between p-4 rounded-xl border border-slate-200 shadow-sm transition-all select-none group ${disabled ? "bg-slate-50 opacity-70 cursor-not-allowed" : "bg-white cursor-pointer hover:border-sky-200"}`} 
      onClick={(e) => {
        if (disabled) return;
        e.preventDefault();
        e.stopPropagation();
        onChange(!isChecked);
      }}
    >
      <span className="text-sm font-bold text-slate-700">{label}</span>
      <div className={`relative w-12 h-6 rounded-full p-1 transition-colors ${isChecked ? 'bg-emerald-500' : 'bg-slate-200'} group-hover:ring-2 group-hover:ring-sky-100`}>
        <input 
          type="checkbox"
          className="hidden"
          checked={isChecked}
          onChange={() => {}} 
        />
        <div className={`w-4 h-4 bg-white rounded-full shadow-md transform transition-transform ${isChecked ? 'translate-x-6' : 'translate-x-0'}`}></div>
      </div>
    </div>
  )
}
