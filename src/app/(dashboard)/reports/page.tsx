"use client";
import React, { useState, useEffect } from "react";
import { 
  PieChart, Pie, Cell, 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { getApiUrl } from "@/utils/api";

const COLORS = ['#0f172a', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export default function ReportsPage() {
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('demographics');
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
    const fetchReports = async () => {
      try {
        const token = localStorage.getItem("access_token");
        const res = await fetch(getApiUrl("/api/stats/reports"), {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const reportData = await res.json();
          setData(reportData);
        } else {
          console.error("Reports API error:", res.status);
          const errText = await res.text();
          console.error("Error body:", errText);
        }
      } catch (e) {
        console.error("Reports fetch exception:", e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchReports();
  }, []);

  if (!hasMounted || isLoading) {
    return (
      <div className="p-12 text-center">
        <div className="animate-pulse flex flex-col items-center">
          <div className="h-4 w-48 bg-slate-200 rounded mb-4"></div>
          <div className="text-sm font-bold text-slate-300 uppercase tracking-[0.2em]">Generating Community Insights...</div>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'demographics', label: 'Demographics', icon: 'groups' },
    { id: 'education', label: 'Education', icon: 'school' },
    { id: 'health', label: 'Health', icon: 'favorite' },
    { id: 'governance', label: 'Community Sphere', icon: 'gavel' },
  ];

  return (
    <main className="p-8 max-w-7xl mx-auto w-full space-y-10 font-sans animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-slate-100">
        <div>
          <nav className="flex items-center gap-2 text-[10px] text-slate-400 mb-2 font-black uppercase tracking-[0.2em]">
            <span>Community Sphere</span>
            <span className="material-symbols-outlined text-[12px]">chevron_right</span>
            <span className="text-primary">Data Insights</span>
          </nav>
          <h2 className="text-4xl font-black text-blue-950 tracking-tight">Community Intelligence</h2>
          <p className="text-slate-500 text-sm font-medium mt-1">Live statistical synthesis of the Sphere community registry.</p>
        </div>
        <div className="flex bg-slate-100 p-1.5 rounded-2xl shadow-inner whitespace-nowrap overflow-x-auto no-scrollbar">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black transition-all duration-300 ${activeTab === tab.id ? 'bg-white text-primary shadow-md scale-105' : 'text-slate-500 hover:text-slate-800 hover:bg-white/50'}`}
            >
              <span className="material-symbols-outlined text-lg">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="transition-all duration-500">
        {activeTab === 'demographics' && renderDemographics(data.demographics)}
        {activeTab === 'education' && renderEducation(data.education)}
        {activeTab === 'health' && renderHealth(data.health)}
        {activeTab === 'governance' && renderGovernance(data.governance)}
      </div>
      
      <footer className="pt-12 border-t border-slate-50 flex justify-between items-center text-[10px] font-bold text-slate-300 uppercase tracking-widest">
        <p>Data Source: Sphere Registry v2.1</p>
        <p>Last Computed: Just Now</p>
      </footer>
    </main>
  );
}

function renderDemographics(demo: any) {
  const total = demo.age_distribution.reduce((acc: any, curr: any) => acc + curr.value, 0);
  
  return (
    <div className="space-y-10">
      {/* Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Analyzed', value: total, icon: 'analytics', color: 'bg-blue-50 text-blue-700' },
          { label: 'Primary Language', value: demo.primary_language || 'N/A', icon: 'translate', color: 'bg-purple-50 text-purple-700' },
          { label: 'Top Origin Region', value: demo.origin_distribution[0]?.name || 'N/A', icon: 'location_on', color: 'bg-emerald-50 text-emerald-700' },
          { label: 'Avg Community Age', value: Math.round(demo.average_age || 0), icon: 'hourglass_empty', color: 'bg-amber-50 text-amber-700' }
        ].map((m, i) => (
          <div key={i} className="bg-white border border-slate-100 p-5 rounded-3xl shadow-sm hover:shadow-md transition-shadow group">
            <div className={`p-2 rounded-xl w-fit ${m.color} mb-3 transition-transform group-hover:scale-110`}>
              <span className="material-symbols-outlined text-xl">{m.icon}</span>
            </div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{m.label}</p>
            <p className="text-xl font-black text-blue-900 mt-1">{m.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
        <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-5 rotate-12">
            <span className="material-symbols-outlined text-9xl">cake</span>
          </div>
          <h4 className="text-xl font-black text-blue-950 mb-8 flex items-center gap-3">
             <div className="w-2 h-8 bg-blue-600 rounded-full"></div>
             Age Distribution
          </h4>
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={demo.age_distribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={120}
                  paddingAngle={8}
                  dataKey="value"
                  cornerRadius={4}
                  label={({ name, percent }) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
                >
                  {demo.age_distribution.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}} />
                <Legend verticalAlign="bottom" height={36} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm">
          <h4 className="text-xl font-black text-blue-950 mb-10 flex items-center gap-3">
             <div className="w-2 h-8 bg-emerald-500 rounded-full"></div>
             Gender Representation
          </h4>
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={demo.gender_distribution}>
                <CartesianGrid strokeDasharray="5 5" vertical={false} stroke="#f8fafc" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 11, fontWeight: '900', fill: '#64748b'}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 11, fontWeight: '700', fill: '#94a3b8'}} />
                <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}} />
                <Bar dataKey="value" fill="url(#colorB)" radius={[10, 10, 0, 0]} barSize={45}>
                  <defs>
                    <linearGradient id="colorB" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.4}/>
                    </linearGradient>
                  </defs>
                  {demo.gender_distribution.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={index === 0 ? '#1d4ed8' : index === 1 ? '#db2777' : '#9333ea'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-2 bg-gradient-to-br from-blue-900 to-indigo-950 p-10 rounded-[2.5rem] shadow-2xl relative overflow-hidden">
           <div className="absolute -right-20 -bottom-20 opacity-10">
             <span className="material-symbols-outlined text-[20rem]">language</span>
           </div>
           <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-10">
              <div className="max-w-xs">
                <h4 className="text-2xl font-black text-white mb-2">Linguistic Landscape</h4>
                <p className="text-blue-200/60 text-sm leading-relaxed">Breaking down the primary spoken languages across the community sphere to optimize communication protocols.</p>
              </div>
              <div className="flex-1 grid grid-cols-2 md:grid-cols-4 gap-6 w-full">
                {demo.linguistic_distribution.slice(0, 8).map((lang: any, idx: number) => (
                  <div key={idx} className="bg-white/5 backdrop-blur-md p-5 rounded-[1.5rem] border border-white/10 hover:bg-white/10 transition-colors">
                    <p className="text-[10px] font-black text-blue-300 uppercase tracking-widest">{lang.name}</p>
                    <p className="text-3xl font-black text-white mt-1">{lang.value}</p>
                    <div className="mt-3 w-8 h-1 bg-blue-500 rounded-full"></div>
                  </div>
                ))}
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}

function renderEducation(edu: any) {
  return (
    <div className="space-y-10">
       <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 bg-gradient-to-tr from-primary to-indigo-600 text-white p-10 rounded-[2rem] shadow-xl shadow-primary/20 relative overflow-hidden">
             <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-60">Community Baseline</p>
             <h5 className="text-2xl font-black mt-2">Literacy Rate</h5>
             <div className="mt-8 flex items-end gap-3 text-7xl font-black leading-none">
                {edu.literacy_rate.toFixed(1)}<span className="text-3xl opacity-50 mb-2">%</span>
             </div>
             
             <div className="mt-10 flex items-center justify-between border-t border-white/20 pt-6">
                <div>
                   <p className="text-[10px] font-black opacity-60 uppercase tracking-widest">Scholarships Availed</p>
                   <p className="text-2xl font-black">{edu.scholarship_count}</p>
                </div>
                <div className="bg-white/20 p-2 rounded-xl">
                   <span className="material-symbols-outlined">auto_awesome</span>
                </div>
             </div>

             <div className="mt-10 h-3 w-full bg-black/20 rounded-full overflow-hidden">
                <div className="bg-white h-full transition-all duration-[2000ms] shadow-[0_0_15px_white]" style={{ width: `${edu.literacy_rate}%` }}></div>
             </div>
          </div>

          <div className="lg:col-span-2 bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm">
             <h4 className="text-xl font-black text-blue-950 mb-8 flex items-center gap-3">
               <div className="w-2 h-8 bg-indigo-500 rounded-full"></div>
               Educational Trajectory
             </h4>
             <div className="h-[250px] w-full">
               <ResponsiveContainer width="100%" height="100%">
                 <BarChart data={edu.levels_distribution}>
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: '900', fill: '#64748b'}} />
                    <Tooltip cursor={{fill: '#f8fafc'}} />
                    <Bar dataKey="value" fill="#6366f1" radius={[8, 8, 8, 8]} barSize={30} />
                 </BarChart>
               </ResponsiveContainer>
             </div>
          </div>
       </div>

       <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm">
             <h4 className="text-xl font-black text-blue-950 mb-8 flex items-center gap-3">
               <div className="w-2 h-8 bg-amber-500 rounded-full"></div>
               Transport Logistics
             </h4>
             <div className="h-[300px] w-full">
               <ResponsiveContainer width="100%" height="100%">
                 <PieChart>
                    <Pie
                      data={edu.transport_distribution}
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      innerRadius={60}
                      dataKey="value"
                      cornerRadius={4}
                      label={({ name }) => name}
                    >
                      {edu.transport_distribution.map((entry: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                 </PieChart>
               </ResponsiveContainer>
             </div>
          </div>

           <div className="bg-slate-900 p-8 rounded-[2rem] shadow-xl">
             <h4 className="text-xl font-black text-white mb-4 flex items-center gap-3">
               <div className="w-2 h-8 bg-emerald-500 rounded-full"></div>
               Educational Investment
             </h4>
             <p className="text-slate-400 text-xs mb-8 uppercase tracking-widest font-black">Community-Wide Spending Analysis</p>
             
             <div className="bg-white/5 p-6 rounded-3xl border border-white/10 mb-8">
                <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-1">Total Community Spending</p>
                <h6 className="text-4xl font-black text-white leading-none">Rs {(edu?.total_spending || 0).toLocaleString()}</h6>
             </div>

             <div className="space-y-3">
                {edu.average_costs.map((cost: any, idx: number) => (
                  <div key={idx} className="flex items-center justify-between p-3 bg-white/5 rounded-2xl border border-white/5 hover:bg-white/10 transition-all group">
                    <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">{cost.level}</span>
                    <div className="flex items-center gap-3">
                       <span className="text-xs font-black text-emerald-400">Rs {cost.avg_cost.toLocaleString()} avg</span>
                       <span className="material-symbols-outlined text-xs text-white/20 group-hover:text-emerald-400 transition-colors">trending_up</span>
                    </div>
                  </div>
                ))}
             </div>
          </div>
       </div>
    </div>
  );
}

function renderHealth(health: any) {
  return (
     <div className="space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white p-10 rounded-[2rem] border border-slate-100 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 p-10 opacity-[0.03] scale-150">
                   <span className="material-symbols-outlined text-[15rem]">health_and_safety</span>
                </div>
                <h4 className="text-xl font-black text-blue-950 mb-8 flex items-center gap-3">
                   <div className="w-2 h-8 bg-rose-500 rounded-full"></div>
                   Prevalent Health Conditions
                </h4>
                <div className="h-[350px] w-full">
                   <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={health.prominent_issues} layout="vertical">
                         <XAxis type="number" hide />
                         <YAxis dataKey="name" type="category" width={110} axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: '900', fill: '#475569'}} />
                         <Tooltip cursor={{fill: '#fff1f2'}} />
                         <Bar dataKey="value" fill="#f43f5e" radius={[10, 10, 10, 10]} barSize={25} />
                      </BarChart>
                   </ResponsiveContainer>
                </div>
            </div>

            <div className="bg-white p-10 rounded-[2rem] border border-slate-100 shadow-sm">
                <h4 className="text-xl font-black text-blue-950 mb-8 flex items-center gap-3">
                   <div className="w-2 h-8 bg-blue-500 rounded-full"></div>
                   Disability Distribution
                </h4>
                <div className="h-[350px] w-full">
                   <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                         <Pie
                            data={health.disability_distribution}
                            cx="50%"
                            cy="50%"
                            innerRadius={70}
                            outerRadius={110}
                            dataKey="value"
                            cornerRadius={5}
                            label={({ name }) => name}
                         >
                            {health.disability_distribution.map((entry: any, index: number) => (
                               <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                         </Pie>
                         <Tooltip />
                      </PieChart>
                   </ResponsiveContainer>
                </div>
            </div>
        </div>

        <div className="bg-white p-10 rounded-[2rem] border border-slate-100 shadow-sm">
            <h4 className="text-xl font-black text-blue-950 mb-8 flex items-center gap-3">
               <div className="w-2 h-8 bg-purple-500 rounded-full"></div>
               Mental Wellbeing Indicators
            </h4>
            <div className="h-[300px] w-full">
               <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={health.mental_health}>
                     <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                     <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: '700', fill: '#64748b'}} />
                     <Tooltip contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                     <Bar dataKey="value" fill="#8b5cf6" radius={[10, 10, 0, 0]} barSize={40} />
                  </BarChart>
               </ResponsiveContainer>
            </div>
        </div>

        <div className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-sm">
           <h4 className="text-xl font-black text-blue-950 mb-10 flex items-center gap-3">
              <div className="w-2 h-8 bg-emerald-500 rounded-full"></div>
              National Immunization Coverage
           </h4>
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
              {health.vaccination_coverage.map((vax: any, idx: number) => (
                 <div key={idx} className="space-y-4 group">
                    <div className="flex justify-between items-end">
                       <div>
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{vax.count} Records</span>
                          <h6 className="text-sm font-black text-slate-800 capitalize mt-1 flex items-center gap-2">
                             {vax.vaccine}
                             <span className={`material-symbols-outlined text-[14px] ${vax.percentage > 80 ? 'text-emerald-500' : 'text-slate-300'}`}>verified</span>
                          </h6>
                       </div>
                       <span className={`text-xl font-black ${vax.percentage > 80 ? 'text-emerald-600' : 'text-primary'}`}>{vax.percentage.toFixed(0)}%</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden shadow-inner p-[2px]">
                       <div 
                          className={`h-full rounded-full transition-all duration-[1500ms] ease-out ${vax.percentage > 80 ? 'bg-emerald-500' : vax.percentage > 50 ? 'bg-blue-500' : 'bg-rose-500'}`} 
                          style={{ width: `${vax.percentage}%` }}
                       ></div>
                    </div>
                 </div>
              ))}
           </div>
        </div>
     </div>
  );
}

function renderGovernance(gov: any) {
  if (!gov) return null;
  return (
    <div className="space-y-10">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm col-span-1">
          <h4 className="text-xl font-black text-blue-950 mb-8 flex items-center gap-3">
             <div className="w-2 h-8 bg-blue-600 rounded-full"></div>
             Family Structure
          </h4>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={gov.family_types}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                  cornerRadius={4}
                >
                  {gov.family_types.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm col-span-1">
          <h4 className="text-xl font-black text-blue-950 mb-8 flex items-center gap-3">
             <div className="w-2 h-8 bg-emerald-500 rounded-full"></div>
             Residency Status
          </h4>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={gov.residency_types}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                  cornerRadius={4}
                >
                  {gov.residency_types.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[(index + 2) % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-slate-900 p-8 rounded-[2rem] shadow-xl col-span-1 text-white">
          <h4 className="text-xl font-black mb-8 flex items-center gap-3">
             <div className="w-2 h-8 bg-purple-500 rounded-full"></div>
             Regional Coverage
          </h4>
          <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
            {gov.regional_distribution.map((reg: any, idx: number) => (
              <div key={idx} className="flex justify-between items-center p-4 bg-white/5 rounded-2xl border border-white/5">
                <span className="text-xs font-black uppercase tracking-widest text-slate-300">{reg.name}</span>
                <span className="text-lg font-black text-purple-400">{reg.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
