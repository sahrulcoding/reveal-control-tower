"use client";

import { useEffect, useState } from "react";

type HealthResponse = {
  status: string;
  service: string;
};

export default function Home() {
  const [backend, setBackend] = useState<HealthResponse | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const checkBackend = async () => {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL;

        const response = await fetch(`${apiUrl}/health`);

        if (!response.ok) {
          throw new Error("Backend request failed");
        }

        const data = await response.json();
        setBackend(data);
      } catch {
        setError(true);
      }
    };

    checkBackend();
  }, []);

  return (
    <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
      <div className="max-w-xl w-full p-8">
        <p className="text-sm text-cyan-400 font-medium mb-2">
          RE:TRUTH
        </p>

        <h1 className="text-4xl font-bold mb-3">
          REVEAL Control Tower
        </h1>

        <p className="text-slate-400 mb-8">
          Reinsurance Technical Accounting & Data Quality Platform
        </p>

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
          <p className="text-sm text-slate-400 mb-2">
            Backend Connection
          </p>

          {backend && (
            <div>
              <p className="text-green-400 font-semibold">
                ● Connected
              </p>

              <p className="text-sm text-slate-400 mt-2">
                {backend.service} — {backend.status}
              </p>
            </div>
          )}

          {!backend && !error && (
            <p className="text-yellow-400">
              Checking backend...
            </p>
          )}

          {error && (
            <p className="text-red-400">
              ● Backend connection failed
            </p>
          )}
        </div>
      </div>
    </main>
  );
}