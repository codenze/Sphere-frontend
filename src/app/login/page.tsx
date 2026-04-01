"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { getApiUrl } from "@/utils/api";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const params = new URLSearchParams();
      params.append('username', username);
      params.append('password', password);

      const res = await fetch(getApiUrl('/api/auth/token'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: params
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.detail || "Authentication Failed. Invalid credentials.");
      } else {
        localStorage.setItem("access_token", data.access_token);
        localStorage.setItem("user_role", data.role);
        // Force unmount logic explicitly pushing into Dashboard
        window.location.href = "/";
      }
    } catch (err) {
      setError("Network fault connecting to authentication server.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative flex flex-col items-center justify-center p-4 bg-transparent">
      {/* Background Image with Overlay */}
      <div className="fixed inset-0 z-[-20]">
        <Image
          src="/background.png"
          alt="Login Background"
          fill
          priority
          className="object-cover"
        />
        <div className="absolute inset-0 bg-blue-900/20 backdrop-blur-[1.5px]"></div>
      </div>

      {error && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded z-50 shadow-lg">
          <span className="block sm:inline font-bold">{error}</span>
        </div>
      )}

      <div className="relative z-10 w-full max-w-md flex flex-col items-center">
        <header className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 flex items-center justify-center w-16 h-16 bg-white rounded-2xl text-primary shadow-2xl transition-transform hover:scale-105 duration-300">
            <span className="material-symbols-outlined text-4xl" data-icon="account_balance">account_balance</span>
          </div>
          <h1 className="text-4xl font-black tracking-tight text-white font-headline drop-shadow-md">
            Community Sphere
          </h1>
          <p className="text-blue-50 text-sm font-semibold tracking-wide mt-2 drop-shadow-md">
            Family & Member Management System
          </p>
        </header>

        <main className="w-full">
          <div className="bg-white/90 backdrop-blur-md rounded-3xl shadow-2xl overflow-hidden border border-white/20">
            <div className="p-8 md:p-10">
              <div className="mb-8">
                <h2 className="text-2xl font-black text-slate-800 font-headline mb-2">Login</h2>
                <p className="text-slate-500 text-sm font-medium">Enter your credentials to access the dashboard.</p>
              </div>
              <form onSubmit={handleLogin} className="space-y-6">
                <div className="space-y-2">
                  <label className="block text-xs font-black tracking-wider text-slate-500 uppercase font-label pl-1" htmlFor="email">
                    Email Address
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                      <span className="material-symbols-outlined text-[20px]" data-icon="mail">mail</span>
                    </div>
                    <input className="block w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold text-slate-800 focus:ring-2 focus:ring-primary focus:bg-white transition-all placeholder:text-slate-300 shadow-sm" id="email" name="email" placeholder="admin@community.org" required type="text" value={username} onChange={(e) => setUsername(e.target.value)} />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="block text-xs font-black tracking-wider text-slate-500 uppercase font-label pl-1" htmlFor="password">
                      Password
                    </label>
                  </div>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                      <span className="material-symbols-outlined text-[20px]" data-icon="lock">lock</span>
                    </div>
                    <input className="block w-full pl-12 pr-12 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold text-slate-800 focus:ring-2 focus:ring-primary focus:bg-white transition-all placeholder:text-slate-300 shadow-sm" id="password" name="password" placeholder="••••••••" required type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
                    <button className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-primary transition-colors" type="button">
                      <span className="material-symbols-outlined text-[20px]" data-icon="visibility">visibility</span>
                    </button>
                  </div>
                </div>
                <div className="pt-2">
                  <button className="w-full py-4 px-4 bg-primary hover:bg-primary-container text-white font-black text-sm rounded-2xl shadow-lg shadow-primary/20 hover:shadow-xl active:scale-[0.98] transition-all duration-150 flex items-center justify-center gap-2" type="submit" disabled={isLoading}>
                    <span>{isLoading ? "Authenticating..." : "Sign In to Registry"}</span>
                    {!isLoading && <span className="material-symbols-outlined text-sm">arrow_forward</span>}
                  </button>
                </div>
              </form>
            </div>
            <div className="bg-slate-50/50 p-5 text-center border-t border-slate-100">
              <a className="text-xs font-black text-primary hover:underline transition-colors inline-flex items-center gap-1 font-label" href="#">
                Forgot your password?
              </a>
            </div>
          </div>

          <footer className="mt-8 flex flex-col items-center gap-2">
            <div className="flex items-center gap-4">
              <span className="text-[10px] font-black text-white/60 uppercase tracking-[0.3em]">Operational Governance</span>
              <span className="w-1 h-1 bg-white/30 rounded-full"></span>
              <span className="text-[10px] font-black text-white/60 uppercase tracking-[0.3em]">v2.5.0</span>
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}
