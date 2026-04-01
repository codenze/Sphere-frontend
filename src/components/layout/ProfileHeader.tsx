"use client";
import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { getApiUrl } from "@/utils/api";

export default function ProfileHeader() {
  const [user, setUser] = useState<any>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const token = localStorage.getItem("access_token");
        if (!token) return;
        const res = await fetch(getApiUrl("/api/users/me"), {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const userData = await res.json();
          setUser(userData);
        }
      } catch (e) {
        console.error("Profile fetch error:", e);
      }
    };
    fetchUser();

    // Click outside listener
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    toast.success("Logged out successfully");
    router.push("/login");
  };

  const getRoleLabel = (role: string) => {
    const mapping: Record<string, string> = {
      'SUPER_ADMIN': 'System Administrator',
      'SPHERE_ADMIN': 'Regional Administrator',
      'COORDINATOR': 'Field Coordinator'
    };
    return mapping[role] || role;
  };

  const userName = user?.email ? user.email.split('@')[0].toUpperCase() : "Admin User";
  const userRole = user?.role ? getRoleLabel(user.role) : "Regional Administrator";

  return (
    <div className="relative" ref={menuRef}>
      <button 
        onClick={() => setIsMenuOpen(!isMenuOpen)}
        className="flex items-center gap-3 ml-6 pl-6 border-l border-slate-100 hover:opacity-80 transition-all outline-none"
      >
        <div className="text-right">
          <p className="text-xs font-bold text-primary leading-none">{userName}</p>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter mt-1">{userRole}</p>
        </div>
        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-primary font-black text-xs shadow-inner">
          {userName.charAt(0)}
        </div>
      </button>

      {/* Dropdown Menu */}
      {isMenuOpen && (
        <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-slate-100 py-1 z-50 animate-in fade-in slide-in-from-top-1 duration-200">
          <div className="px-4 py-2 border-b border-slate-50 mb-1">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Account Actions</p>
          </div>
          
          <button 
            onClick={() => {
              setIsMenuOpen(false);
              router.push("/profile");
            }}
            className="w-full text-left px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 hover:text-primary flex items-center gap-3 transition-colors"
          >
            <span className="material-symbols-outlined text-lg">person</span>
            View Profile
          </button>

          <button 
            onClick={handleLogout}
            className="w-full text-left px-4 py-2 text-xs font-bold text-error hover:bg-error/5 flex items-center gap-3 transition-colors"
          >
            <span className="material-symbols-outlined text-lg">logout</span>
            Sign Out
          </button>
        </div>
      )}
    </div>
  );
}
