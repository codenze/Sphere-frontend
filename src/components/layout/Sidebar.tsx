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

  useEffect(() => {
    if (pathname === "/families" || pathname.startsWith("/drafts") || pathname.startsWith("/rejected") || pathname.startsWith("/approved") || pathname.startsWith("/submitted")) {
      setIsFamiliesExpanded(true);
    }
  }, [pathname]);

  const navLinks = [
    { name: "Dashboard", href: "/", icon: "dashboard" },
    { name: "Families", href: "/families", icon: "groups" },
    { name: "Drafts", href: "/drafts", icon: "description" },
    { name: "Rejected", href: "/rejected", icon: "cancel" },
    { name: "Reports", href: "/reports", icon: "analytics" },
  ];

  if (userRole === "SUPER_ADMIN" || userRole === "SPHERE_ADMIN") {
    navLinks.push({ name: "Users", href: "/users", icon: "manage_accounts" });
  }

  return (
    <aside className={`sticky top-0 h-screen flex flex-col py-8 border-r-0 bg-slate-100 dark:bg-slate-950 z-40 transition-all duration-300 ease-in-out ${isCollapsed ? 'w-20 px-2' : 'w-64 pl-4'}`}>
      <div className={`mb-10 transition-all duration-300 ${isCollapsed ? 'px-2 text-center' : 'px-4'}`}>
        <h1 className={`text-xl font-black text-blue-900 dark:text-white leading-tight transition-all duration-300 ${isCollapsed ? 'text-lg opacity-0 h-0 hidden' : 'block'}`}>
          Community Sphere
        </h1>
        <p className={`text-[10px] font-bold tracking-wide text-slate-500 uppercase transition-opacity duration-300 ${isCollapsed ? 'opacity-0 h-0 hidden' : 'opacity-100 block'}`}>
          digital catalog
        </p>
      </div>

      <nav className="flex-1 space-y-1 transition-all duration-300 pr-4">
        {navLinks.map((link) => {
          const isActive = link.href === "/"
            ? pathname === "/"
            : pathname.startsWith(link.href);

          return (
            <Link
              key={link.name}
              href={link.href}
              className={`flex items-center px-4 py-3 rounded-l-lg transition-all hover:translate-x-1 duration-200 ease-in-out ${isActive
                ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-200 shadow-sm font-bold'
                : 'text-slate-600 dark:text-slate-400 hover:text-blue-600 font-medium'
                } ${isCollapsed ? 'justify-center rounded-lg px-0' : ''}`}
            >
              <span className={`material-symbols-outlined ${isCollapsed ? 'mr-0' : 'mr-3'}`}>{link.icon}</span>
              {!isCollapsed && <span className="text-sm font-medium tracking-wide">{link.name}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="px-4 pt-6 border-t border-slate-200/50 dark:border-slate-800">
        <div className={`flex items-center space-x-3 transition-all duration-300 ${isCollapsed ? 'justify-center' : ''}`}>
          <div className="w-8 h-8 rounded bg-primary-container flex items-center justify-center text-white shrink-0">
            <span className="material-symbols-outlined text-sm">corporate_fare</span>
          </div>
          {!isCollapsed && (
            <div className="overflow-hidden">
              <p className="text-sm font-black text-blue-900 dark:text-blue-200 truncate leading-none">AMC Jamat Khana</p>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter truncate mt-1">RWP | Central | Pakistan</p>
            </div>
          )}
        </div>
      </div>

      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="mt-4 mx-4 p-2 text-slate-400 hover:text-primary transition-colors flex items-center justify-end"
      >
        <span className="material-symbols-outlined">
          {isCollapsed ? 'dock_to_right' : 'dock_to_left'}
        </span>
      </button>
    </aside>
  );
}
