"use client";

import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { getApiUrl } from "@/utils/api";

type UserRole = "SUPER_ADMIN" | "SPHERE_ADMIN" | "VERIFIER" | "COORDINATOR";

interface User {
  id: string;
  email: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
}

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Form state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("COORDINATOR");

  const [resetUserId, setResetUserId] = useState<string | null>(null);
  const [resetPasswordStr, setResetPasswordStr] = useState("");

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(getApiUrl("/api/users/all"), {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setUsers(data);
      } else {
        toast.error("Failed to load users.");
      }
    } catch (e) {
      toast.error("Network error.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleDeleteUser = async (id: string, userEmail: string) => {
    if (!confirm(`Are you sure you want to permanently delete user ${userEmail}?`)) return;
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(getApiUrl(`/api/users/${id}`), {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        toast.success("User deleted successfully.");
        fetchUsers();
      } else {
        const data = await res.json();
        toast.error(data.detail || "Failed to delete user.");
      }
    } catch (e) {
      toast.error("Network error.");
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetUserId) return;
    setIsSubmitting(true);
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(getApiUrl(`/api/users/${resetUserId}/reset-password`), {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ new_password: resetPasswordStr })
      });
      if (res.ok) {
        toast.success("Password reset successfully!");
        setResetUserId(null);
        setResetPasswordStr("");
      } else {
        const data = await res.json();
        toast.error(data.detail || "Failed to reset password.");
      }
    } catch (e) {
      toast.error("Network error.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(getApiUrl("/api/users/"), {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({
          email,
          password,
          role: role,
          is_active: true
        })
      });

      if (res.ok) {
        toast.success("User added successfully!");
        setIsModalOpen(false);
        setEmail("");
        setPassword("");
        setRole("COORDINATOR");
        fetchUsers();
      } else {
        const data = await res.json();
        toast.error(data.detail || "Failed to add user.");
      }
    } catch (e) {
      toast.error("Network error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto w-full animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-800 font-headline mb-1">User Management</h1>
          <p className="text-slate-500 font-medium">Manage registry access and coordinate field teams.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-primary hover:bg-primary-container text-white px-6 py-3 rounded-xl font-bold tracking-wide shadow-lg shadow-primary/20 transition-all hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 flex items-center gap-2"
        >
          <span className="material-symbols-outlined text-[20px]">person_add</span>
          Add New User
        </button>
      </div>

      <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden">
        {isLoading ? (
          <div className="p-12 flex justify-center items-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : users.length === 0 ? (
          <div className="p-12 text-center text-slate-500 font-medium">
            No coordinators found in your hierarchy.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-100">
                  <th className="px-6 py-5 text-xs font-black text-slate-500 uppercase tracking-wider">User / Email</th>
                  <th className="px-6 py-5 text-xs font-black text-slate-500 uppercase tracking-wider">Role</th>
                  <th className="px-6 py-5 text-xs font-black text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-5 text-xs font-black text-slate-500 uppercase tracking-wider">Created</th>
                  <th className="px-6 py-5 text-xs font-black text-slate-500 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-lg">
                          {user.email.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-800">{user.email}</p>
                          <p className="text-xs text-slate-500 font-medium opacity-0 group-hover:opacity-100 transition-opacity">ID: {user.id.substring(0,8)}...</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold bg-purple-100 text-purple-700">
                        {user.role}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold ${user.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${user.is_active ? 'bg-green-500' : 'bg-red-500'}`}></span>
                        {user.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600 font-medium">
                      {new Date(user.created_at).toLocaleDateString(undefined, {
                        year: 'numeric', month: 'short', day: 'numeric'
                      })}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button 
                          onClick={() => setResetUserId(user.id)}
                          className="p-2 text-slate-400 hover:bg-slate-100 hover:text-primary rounded-lg transition-colors"
                          title="Reset Password"
                        >
                          <span className="material-symbols-outlined text-lg">lock_reset</span>
                        </button>
                        <button 
                          onClick={() => handleDeleteUser(user.id, user.email)}
                          className="p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 rounded-lg transition-colors"
                          title="Delete User"
                        >
                          <span className="material-symbols-outlined text-lg">delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add User Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h2 className="text-xl font-black text-slate-800 font-headline">New User Account</h2>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 hover:bg-slate-200/50 p-2 rounded-full transition-colors"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            
            <form onSubmit={handleAddUser} className="p-6">
              <div className="space-y-5">
                <div className="space-y-2">
                  <label className="block text-xs font-black tracking-wider text-slate-500 uppercase pl-1" htmlFor="email">
                    Coordinator Email
                  </label>
                  <input 
                    id="email" 
                    type="text" 
                    required 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-800 focus:ring-2 focus:ring-primary focus:bg-white transition-all placeholder:text-slate-300" 
                    placeholder="coord_name" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-xs font-black tracking-wider text-slate-500 uppercase pl-1" htmlFor="role">
                    Assignment Role
                  </label>
                  <select 
                    id="role"
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                    className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-800 focus:ring-2 focus:ring-primary focus:bg-white transition-all appearance-none"
                  >
                    <option value="COORDINATOR">Field Coordinator</option>
                    <option value="VERIFIER">Verifier (Oversight)</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-black tracking-wider text-slate-500 uppercase pl-1" htmlFor="password">
                    Initial Password
                  </label>
                  <input 
                    id="password" 
                    type="password" 
                    required 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-800 focus:ring-2 focus:ring-primary focus:bg-white transition-all placeholder:text-slate-300" 
                    placeholder="••••••••" 
                  />
                  <p className="text-xs text-slate-400 font-medium pl-1">They will be required to change this upon first login.</p>
                </div>
              </div>
              
              <div className="mt-8 flex gap-3">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="flex-1 py-3 px-4 bg-primary hover:bg-primary-container text-white font-black text-sm rounded-xl shadow-lg shadow-primary/20 hover:shadow-xl active:scale-[0.98] transition-all disabled:opacity-70 disabled:active:scale-100 flex justify-center items-center gap-2"
                >
                  {isSubmitting ? (
                    <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  ) : (
                     "Create Account"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Reset Password Modal */}
      {resetUserId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h2 className="text-xl font-black text-slate-800 font-headline">Reset Password</h2>
              <button 
                onClick={() => { setResetUserId(null); setResetPasswordStr(""); }}
                className="text-slate-400 hover:text-slate-600 hover:bg-slate-200/50 p-2 rounded-full transition-colors"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <form onSubmit={handleResetPassword} className="p-6">
              <div className="space-y-2">
                <label className="block text-xs font-black tracking-wider text-slate-500 uppercase pl-1">New Password</label>
                <input 
                  type="password" 
                  required 
                  value={resetPasswordStr}
                  onChange={(e) => setResetPasswordStr(e.target.value)}
                  className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-800 focus:ring-2 focus:ring-primary focus:bg-white transition-all placeholder:text-slate-300" 
                  placeholder="••••••••" 
                />
                <p className="text-xs text-slate-400 font-medium pl-1 mt-1">They will be required to change this upon first login.</p>
              </div>
              <div className="mt-8 flex gap-3">
                <button type="button" onClick={() => { setResetUserId(null); setResetPasswordStr(""); }} className="flex-1 py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm rounded-xl transition-colors">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="flex-1 py-3 px-4 bg-primary hover:bg-primary-container text-white font-black text-sm rounded-xl transition-all disabled:opacity-70">
                  {isSubmitting ? "Resetting..." : "Confirm Reset"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
