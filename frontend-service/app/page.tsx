"use client";

import { useAuth } from "@/providers/AuthProvider";
import { useState } from "react";

interface UserProfile {
  id: string;
  email: string;
  name: string;
  picture?: string | null;
}

export default function Home() {
  const { authenticated, token, login, logout } = useAuth();
  const [backendData, setBackendData] = useState<UserProfile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchProfileFromGateway = async () => {
    if (!token) return;
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("http://localhost:8082/api/v1/users/me", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });

      if (!res.ok) throw new Error(`Server returned status code: ${res.status}`);

      const data: UserProfile = await res.json();
      setBackendData(data);
    } catch (err: any) {
      setError(err.message || "Failed to contact API Gateway");
    } finally {
      setLoading(false);
    }
  };

  return (
      <main className="min-h-screen bg-slate-950 text-slate-100 antialiased selection:bg-blue-500/30">
        <div className="max-w-2xl mx-auto px-4 py-12 space-y-8">

          {/* Header Action Row */}
          <header className="flex justify-between items-center border-b border-slate-800 pb-5">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white">Microservices Test Panel</h1>
              <p className="text-xs text-slate-400 mt-1">Status Verification Interface via Port 8082</p>
            </div>
            <button
                onClick={authenticated ? logout : login}
                className={`px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200 ${
                    authenticated
                        ? "bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700"
                        : "bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/10"
                }`}
            >
              {authenticated ? "Log Out" : "Sign In with Google"}
            </button>
          </header>

          {/* Unauthenticated State Container */}
          {!authenticated && (
              <div className="bg-slate-900/50 backdrop-blur-sm p-8 rounded-xl text-center border border-slate-800/80 shadow-xl">
                <p className="text-slate-400 text-sm max-w-sm mx-auto leading-relaxed">
                  Please authenticate through Keycloak to start generating secure cross-service handshakes.
                </p>
              </div>
          )}

          {/* Authenticated Dashboard Core View */}
          {authenticated && (
              <div className="space-y-6">

                {/* Connection Information Block */}
                <div className="bg-slate-900/60 p-5 rounded-xl border border-slate-800 space-y-3 shadow-md">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                    <h2 className="text-sm font-semibold text-emerald-400 tracking-wide uppercase">
                      Connected to Keycloak
                    </h2>
                  </div>
                  <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-900/60 shadow-inner">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
                  Active JWT Access Token
                </span>
                    <div className="text-xs font-mono break-all text-slate-400 max-h-24 overflow-y-auto selection:bg-blue-500/40 custom-scrollbar pr-1">
                      {token}
                    </div>
                  </div>
                </div>

                {/* Network Triggers */}
                <button
                    onClick={fetchProfileFromGateway}
                    disabled={loading}
                    className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold py-3.5 px-4 rounded-xl transition-all duration-200 shadow-lg shadow-emerald-950/40 tracking-wide text-sm active:scale-[0.99]"
                >
                  {loading ? "Fetching instance payload..." : "Trigger Endpoint Request (/me via Port 8082)"}
                </button>

                {/* Response Area Output Container */}
                {backendData && (
                    <div className="bg-slate-900/40 rounded-xl border border-slate-800 overflow-hidden shadow-lg animate-in fade-in slide-in-from-bottom-2 duration-300">
                      <div className="px-5 py-3 border-b border-slate-800 bg-slate-900/20">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                          Microservice Payload Response
                        </h3>
                      </div>
                      <div className="p-5 flex items-center gap-5 bg-slate-950/40">
                        <UserAvatar
                            avatarUrl={backendData.picture}
                            givenName={backendData.name}
                            familyName="Filthi"
                        />
                        <div className="space-y-1 min-w-0">
                          <h4 className="font-bold text-lg text-white leading-tight truncate">
                            {backendData.name}
                          </h4>
                          <p className="text-sm text-slate-400 truncate">{backendData.email}</p>
                          <p className="text-[11px] text-slate-500 font-mono pt-1 select-all truncate">
                            ID: {backendData.id}
                          </p>
                        </div>
                      </div>
                    </div>
                )}

                {/* Diagnostic Logs */}
                {error && (
                    <div className="bg-red-950/30 border border-red-900/60 text-red-400 p-4 rounded-xl text-xs font-mono shadow-md animate-in shake duration-200">
                      <span className="font-bold uppercase tracking-wider block mb-1 text-red-300">Handshake Failure:</span>
                      {error}
                    </div>
                )}
              </div>
          )}
        </div>
      </main>
  );
}

// Reusable Safe Fallback Avatar Subcomponent
function UserAvatar({
                      avatarUrl,
                      givenName = "P",
                      familyName = "F"
                    }: {
  avatarUrl?: string | null;
  givenName?: string;
  familyName?: string;
}) {
  const [imageError, setImageError] = useState(false);

  const firstInitial = givenName?.trim() ? givenName.trim().charAt(0) : "P";
  const lastInitial = familyName?.trim() ? familyName.trim().charAt(0) : "F";

  const initials = `${firstInitial}${lastInitial}`.toUpperCase();

  return (
      <div className="h-16 w-16 rounded-full overflow-hidden shrink-0 bg-slate-800 border-2 border-emerald-500/80 shadow-md flex items-center justify-center select-none">
        {avatarUrl && !imageError ? (
            <img
                src={avatarUrl}
                alt={`${givenName || "User"} profile`}
                className="h-full w-full object-cover"
                onError={() => setImageError(true)}
            />
        ) : (
            <span className="text-xl font-bold tracking-wider text-slate-200 font-mono">
          {initials}
        </span>
        )}
      </div>
  );
}