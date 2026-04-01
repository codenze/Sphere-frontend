"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Sidebar() {
  const pathname = usePathname() || "";
  const [isFamiliesExpanded, setIsFamiliesExpanded] = useState(true);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [userRole, setUserRole] = useState<string | null>(null);

  useEffect(() => {
    setUserRole(localStorage.getItem("user_role"));
  }, []);

  // Auto-expand if on a families-related page
  useEffect(() => {
    if (pathname === "/families" || pathname.startsWith("/drafts") || pathname.startsWith("/rejected") || pathname.startsWith("/approved") || pathname.startsWith("/submitted")) {
      setIsFamiliesExpanded(true);
    }
  }, [pathname]);

  const navLinks = [
    { name: "Dashboard", href: "/", icon: "dashboard" },
    { name: "Reports", href: "/reports", icon: "analytics" },
    { 
      name: "Families", 
      href: "/families", 
      icon: "groups",
      submenu: [
        { name: "Overview", href: "/families", icon: "database" },
        { name: "Drafts", href: "/drafts", icon: "description" },
        { name: "Submitted", href: "/submitted", icon: "rule" },
        { name: "Rejected", href: "/rejected", icon: "cancel" },
        { name: "Approved", href: "/approved", icon: "task_alt" },
      ]
    },
  ];

  if (userRole === "SUPER_ADMIN" || userRole === "SPHERE_ADMIN") {
    navLinks.push({ name: "Users", href: "/users", icon: "manage_accounts" });
  }

  return (
    <aside className={`flex-shrink-0 h-screen sticky top-0 flex flex-col py-8 border-r border-outline-variant/10 bg-slate-100 dark:bg-slate-950 z-40 overflow-y-auto transition-all duration-300 ease-in-out ${isCollapsed ? 'w-20 px-2' : 'w-64 pl-4'}`}>
      <div className={`mb-10 transition-all duration-300 ${isCollapsed ? 'px-2 text-center' : 'px-4'}`}>
        <h1 className={`font-black text-blue-900 dark:text-white leading-tight transition-all duration-300 ${isCollapsed ? 'text-lg' : 'text-xl'}`}>
          {isCollapsed ? 'CS' : 'Community Sphere'}
        </h1>
        <p className={`text-[10px] font-bold tracking-wide text-slate-500 uppercase transition-opacity duration-300 ${isCollapsed ? 'opacity-0 h-0 hidden' : 'opacity-100 block'}`}>Data Oversight</p>
      </div>

      <nav className="flex-1 space-y-2 pr-2">
        {navLinks.map((link) => {
          const isFamilies = link.name === "Families";
          const isParentActive = link.href === "/"
            ? pathname === "/"
            : pathname.startsWith(link.href) || (link.submenu?.some(sub => pathname.startsWith(sub.href)));

          return (
            <div key={link.name} className="space-y-1">
              <div className="flex items-center">
                <Link
                  href={link.href}
                  title={isCollapsed ? link.name : ""}
                  className={`flex-1 flex items-center rounded-l-lg transition-all hover:translate-x-1 duration-200 ease-in-out ${isCollapsed ? 'justify-center py-4 rounded-xl px-0 ml-1' : 'px-4 py-3'} ${isParentActive
                    ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-200 shadow-sm font-bold border-r-4 border-primary'
                    : 'text-slate-600 dark:text-slate-400 hover:text-blue-600 font-medium'
                    }`}
                >
                  <span className={`material-symbols-outlined transition-all duration-300 ${isCollapsed ? 'mr-0 text-2xl' : 'mr-3'}`}>{link.icon}</span>
                  <span className={`text-sm tracking-wide transition-all duration-300 ${isCollapsed ? 'opacity-0 w-0 hidden' : 'opacity-100 block'}`}>{link.name}</span>
                </Link>
                {link.submenu && !isCollapsed && (
                   <button 
                     onClick={(e) => {
                       e.preventDefault();
                       setIsFamiliesExpanded(!isFamiliesExpanded);
                     }}
                     className="p-3 text-slate-400 hover:text-primary transition-colors outline-none"
                   >
                     <span className="material-symbols-outlined text-xs">
                       {isFamiliesExpanded ? 'expand_more' : 'chevron_right'}
                     </span>
                   </button>
                )}
              </div>

              {link.submenu && isFamiliesExpanded && !isCollapsed && (
                <div className="ml-6 mt-1 space-y-1 border-l-2 border-slate-200 dark:border-slate-800 animate-in fade-in slide-in-from-top-1 duration-200">
                  {link.submenu.map((sub) => {
                    if ((userRole === "SPHERE_ADMIN" || userRole === "VERIFIER") && sub.name === "Drafts") return null;

                    const isSubActive = sub.href === "/families" 
                      ? pathname === "/families" 
                      : pathname.startsWith(sub.href);

                    return (
                      <Link
                        key={sub.name}
                        href={sub.href}
                        className={`flex items-center pl-6 pr-4 py-2 rounded-l-lg text-xs transition-all hover:pl-8 duration-200 ${isSubActive
                          ? 'text-primary font-black'
                          : 'text-slate-500 hover:text-primary font-bold'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[14px] mr-2 opacity-70">{sub.icon}</span>
                        {sub.name}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Collapse Toggle */}
      <div className="mt-auto px-4 pb-4">
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all duration-300 ${isCollapsed ? 'justify-center bg-slate-200 text-primary' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
        >
          <span className="material-symbols-outlined">
            {isCollapsed ? 'dock_to_right' : 'dock_to_left'}
          </span>
          {!isCollapsed && <span className="text-xs font-black uppercase tracking-widest">Collapse Menu</span>}
        </button>
      </div>
    </aside>
  );
}
