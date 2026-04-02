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
        window.location.href = "/";
      }
    } catch (err) {
      setError("Network fault connecting to authentication server.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-surface text-on-surface min-h-screen flex flex-col items-center justify-center p-6 selection:bg-primary-fixed selection:text-on-primary-fixed relative overflow-hidden">
      {/* Full-screen Background Image */}
      <div className="absolute inset-0 z-0">
        <Image 
          src="/background.png" 
          alt="Background" 
          fill 
          priority
          className="object-cover opacity-30"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-blue-950/20 backdrop-blur-[2px]"></div>
      </div>

      {/* Decorative background elements */}
      <div className="fixed bottom-8 right-8 pointer-events-none opacity-20 z-10">
        <span className="material-symbols-outlined text-[120px] text-primary select-none">shield_with_heart</span>
      </div>

      <header className="mb-12 flex flex-col items-center text-center relative z-10">
        <div className="mb-4 flex items-center justify-center w-14 h-14 bg-primary rounded-xl text-on-primary shadow-lg shadow-primary/20">
          <span className="material-symbols-outlined text-3xl">account_balance</span>
        </div>
        <h1 className="text-2xl font-black tracking-tight text-primary font-headline">
          Community Sphere
        </h1>
        <p className="text-on-surface-variant text-sm font-medium tracking-wide mt-1">
          Community Family & Member Management System
        </p>
      </header>

      <main className="w-full max-w-md relative z-10">
        <div className="bg-surface-container-lowest rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden">
          <div className="p-8 md:p-10">
            <div className="mb-8">
              <h2 className="text-xl font-bold text-on-surface font-headline mb-2">Community Sphere Login</h2>
              <p className="text-on-surface-variant text-sm font-body">Enter your credentials to access organizational oversight tools.</p>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-error-container text-on-error-container text-sm font-bold rounded-lg border border-error/10 flex items-center gap-3">
                <span className="material-symbols-outlined">error</span>
                {error}
              </div>
            )}

            <form className="space-y-6" onSubmit={handleLogin}>
              <div className="space-y-2">
                <label className="block text-xs font-bold tracking-wider text-on-surface-variant uppercase font-label" htmlFor="email">
                  Email Address
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-outline">
                    <span className="material-symbols-outlined text-[20px]">mail</span>
                  </div>
                  <input 
                    className="block w-full pl-10 pr-4 py-3 bg-surface-container-low border-0 rounded-lg text-sm text-on-surface focus:ring-2 focus:ring-surface-tint focus:bg-surface-container-lowest transition-all placeholder:text-outline-variant" 
                    id="email" 
                    name="email" 
                    placeholder="name@organization.gov" 
                    required 
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="block text-xs font-bold tracking-wider text-on-surface-variant uppercase font-label" htmlFor="password">
                    Password
                  </label>
                </div>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-outline">
                    <span className="material-symbols-outlined text-[20px]">lock</span>
                  </div>
                  <input 
                    className="block w-full pl-10 pr-10 py-3 bg-surface-container-low border-0 rounded-lg text-sm text-on-surface focus:ring-2 focus:ring-surface-tint focus:bg-surface-container-lowest transition-all placeholder:text-outline-variant" 
                    id="password" 
                    name="password" 
                    placeholder="••••••••" 
                    required 
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button className="absolute inset-y-0 right-0 pr-3 flex items-center text-outline hover:text-primary transition-colors" type="button">
                    <span className="material-symbols-outlined text-[20px]">visibility</span>
                  </button>
                </div>
              </div>

              <div className="pt-2">
                <button 
                  className="w-full py-3.5 px-4 bg-gradient-to-r from-primary to-primary-container text-on-primary font-bold text-sm rounded-lg shadow-md hover:shadow-lg hover:brightness-110 active:scale-[0.98] transition-all duration-150 flex items-center justify-center gap-2" 
                  type="submit"
                  disabled={isLoading}
                >
                  {isLoading ? "Authenticating..." : "Log In to Dashboard"}
                </button>
              </div>
            </form>
          </div>
          <div className="bg-surface-container-low p-4 text-center border-t border-outline-variant/10">
            <a className="text-xs font-bold text-primary hover:text-primary-container transition-colors inline-flex items-center gap-1 font-label" href="#">
              <span className="material-symbols-outlined text-[16px]">help</span>
              Forgot Password?
            </a>
          </div>
        </div>
        <footer className="mt-8 flex flex-col items-center gap-4">
          <div className="flex items-center gap-6">
            <span className="text-[10px] font-bold text-outline uppercase tracking-[0.2em]">digital catalog</span>
            <span className="w-1 h-1 bg-outline-variant rounded-full"></span>
            <span className="text-[10px] font-bold text-outline uppercase tracking-[0.2em]">v2.4.0</span>
          </div>
          <div className="flex gap-2">
            <div className="w-8 h-1 bg-surface-variant rounded-full"></div>
            <div className="w-8 h-1 bg-surface-dim rounded-full"></div>
            <div className="w-8 h-1 bg-surface-variant rounded-full"></div>
          </div>
        </footer>
      </main>
    </div>
  );
}
