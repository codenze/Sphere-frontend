"use client";
import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { getApiUrl } from "@/utils/api";

export default function ProfilePage() {
  const [user, setUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [passwords, setPasswords] = useState({
    old_password: "",
    new_password: "",
    confirm_password: ""
  });
  const [isUpdating, setIsUpdating] = useState(false);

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
      } finally {
        setIsLoading(false);
      }
    };
    fetchUser();
  }, []);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwords.new_password !== passwords.confirm_password) {
      toast.error("New passwords do not match");
      return;
    }
    if (passwords.new_password.length < 8) {
      toast.error("New password must be at least 8 characters");
      return;
    }

    try {
      setIsUpdating(true);
      const token = localStorage.getItem("access_token");
      const res = await fetch(getApiUrl("/api/auth/change-password"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          old_password: passwords.old_password,
          new_password: passwords.new_password
        })
      });

      if (res.ok) {
        toast.success("Password updated successfully");
        setPasswords({ old_password: "", new_password: "", confirm_password: "" });
      } else {
        const data = await res.json();
        toast.error(data.detail || "Failed to update password");
      }
    } catch (e) {
      toast.error("Network error. Please try again.");
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading) {
    return <div className="p-12 text-center text-sm font-bold text-slate-300 animate-pulse uppercase tracking-[0.2em]">Synchronizing account data...</div>;
  }

  const roleLabels: Record<string, string> = {
    'SUPER_ADMIN': 'System Administrator',
    'SPHERE_ADMIN': 'Regional Administrator',
    'COORDINATOR': 'Field Coordinator'
  };

  return (
    <main className="p-8 max-w-4xl mx-auto w-full space-y-8 font-sans">
      <div className="flex flex-col gap-2">
        <nav className="flex items-center gap-2 text-xs text-slate-400 mb-2 font-bold uppercase tracking-widest">
            <span>Settings</span>
            <span className="material-symbols-outlined text-[10px]">chevron_right</span>
            <span className="text-primary font-black">User Profile</span>
        </nav>
        <h2 className="text-3xl font-black text-on-surface tracking-tight">Account Configuration</h2>
        <p className="text-slate-500 text-sm font-medium">Manage your administrative identity and security preferences.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Profile Card */}
        <div className="md:col-span-1 space-y-6">
          <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm text-center">
            <div className="w-24 h-24 rounded-full bg-primary/5 text-primary flex items-center justify-center mx-auto mb-6 text-4xl font-black shadow-inner">
              {user?.email?.charAt(0).toUpperCase()}
            </div>
            <h3 className="text-lg font-black text-on-surface tracking-tight">{user?.email?.split('@')[0].toUpperCase()}</h3>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
              {roleLabels[user?.role] || user?.role}
            </p>
            
            <div className="mt-8 pt-8 border-t border-slate-50 text-left space-y-4">
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Email Address</p>
                <p className="text-sm font-medium text-slate-600 truncate">{user?.email}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Join Date</p>
                <p className="text-sm font-medium text-slate-600">
                  {new Date(user?.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Security Settings */}
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-xl bg-error/5 text-error flex items-center justify-center">
                <span className="material-symbols-outlined">security</span>
              </div>
              <div>
                <h4 className="text-lg font-black text-on-surface tracking-tight">Security Credentials</h4>
                <p className="text-xs text-slate-500 font-medium">Update your administrative access password.</p>
              </div>
            </div>

            <form onSubmit={handleChangePassword} className="space-y-6">
              <div className="grid grid-cols-1 gap-6">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 block">Current Password</label>
                  <input 
                    type="password" 
                    required
                    value={passwords.old_password}
                    onChange={(e) => setPasswords({...passwords, old_password: e.target.value})}
                    className="w-full bg-slate-50 border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-primary/20 transition-all text-sm outline-none"
                    placeholder="Enter current password"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 block">New Password</label>
                    <input 
                      type="password" 
                      required
                      value={passwords.new_password}
                      onChange={(e) => setPasswords({...passwords, new_password: e.target.value})}
                      className="w-full bg-slate-50 border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-primary/20 transition-all text-sm outline-none"
                      placeholder="Minimum 8 characters"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 block">Confirm New Password</label>
                    <input 
                      type="password" 
                      required
                      value={passwords.confirm_password}
                      onChange={(e) => setPasswords({...passwords, confirm_password: e.target.value})}
                      className="w-full bg-slate-50 border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-primary/20 transition-all text-sm outline-none"
                      placeholder="Repeat new password"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4">
                <button 
                  type="submit"
                  disabled={isUpdating}
                  className="w-full sm:w-auto px-8 py-3 bg-primary text-white font-bold rounded-xl text-sm shadow-lg shadow-primary/20 hover:opacity-90 transition-all active:scale-95 disabled:opacity-50"
                >
                  {isUpdating ? "Updating Credentials..." : "Update Password"}
                </button>
              </div>
            </form>
          </div>
          
          <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100/50">
            <div className="flex items-start gap-4">
              <span className="material-symbols-outlined text-orange-400 mt-0.5">info</span>
              <p className="text-xs text-slate-500 leading-relaxed font-medium">
                <strong className="text-slate-700 block mb-1 uppercase tracking-wider text-[10px]">Password Requirements</strong>
                Ensure your new password contains at least 8 characters. Avoid using easily guessable information or reused passwords from other services to maintain system integrity.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
