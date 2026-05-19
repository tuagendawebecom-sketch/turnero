"use client";

import { useEffect, useState } from "react";
import { signInWithCustomToken } from "firebase/auth";
import { auth } from "@/lib/firebase/auth-client";

type Props = {
  children: React.ReactNode;
};

export default function AdminFirebaseAuthGate({ children }: Props) {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function signInAdminFirebase() {
      try {
        setReady(false);
        setError("");

        const response = await fetch("/api/admin/firebase-token", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("ADMIN_FIREBASE_TOKEN_FAILED");
        }

        const data = (await response.json()) as { token?: unknown };
        const token = typeof data.token === "string" ? data.token : "";

        if (!token) {
          throw new Error("ADMIN_FIREBASE_TOKEN_MISSING");
        }

        await signInWithCustomToken(auth, token);

        if (!cancelled) {
          setReady(true);
        }
      } catch (err) {
        console.error("Error autenticando Firebase admin:", err);

        if (!cancelled) {
          setError("No se pudo habilitar el acceso a datos del panel.");
        }
      }
    }

    void signInAdminFirebase();

    return () => {
      cancelled = true;
    };
  }, []);

  if (error) {
    return (
      <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-red-200">
        {error}
      </div>
    );
  }

  if (!ready) {
    return (
      <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-4 text-neutral-300">
        Conectando el panel con Firebase...
      </div>
    );
  }

  return <>{children}</>;
}
