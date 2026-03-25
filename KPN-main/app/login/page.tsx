"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { LanguageToggle, type Lang } from "../components/LanguageToggle";

const translations = {
  en: {
    subtitle: "Enter password to continue",
    placeholder: "Password",
    error: "Incorrect password",
    button: "Continue",
    loading: "Checking…",
  },
  nl: {
    subtitle: "Voer het wachtwoord in om verder te gaan",
    placeholder: "Wachtwoord",
    error: "Onjuist wachtwoord",
    button: "Doorgaan",
    loading: "Controleren…",
  },
};

export default function Login() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [lang, setLang] = useState<Lang>("en");
  const router = useRouter();

  useEffect(() => {
    const saved = localStorage.getItem("kpn_lang");
    if (saved === "nl") setLang("nl");
  }, []);

  const updateLang = (l: Lang) => {
    setLang(l);
    localStorage.setItem("kpn_lang", l);
  };

  const t = translations[lang];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(false);

    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });

    if (res.ok) {
      router.push("/");
      router.refresh();
    } else {
      setError(true);
      setPassword("");
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-white px-4">
      <div className="absolute top-4 right-6">
        <LanguageToggle lang={lang} setLang={updateLang} />
      </div>
      <Image src="/kpn-logo.png" alt="KPN" width={160} height={80} className="mb-6" />
      <h1 className="font-extended font-black text-kpn-green text-3xl mb-1">KPN Sparrow</h1>
      <p className="text-gray-400 text-sm mb-8">{t.subtitle}</p>
      <form onSubmit={handleSubmit} className="w-full max-w-xs flex flex-col gap-3">
        <input
          type="password"
          value={password}
          onChange={(e) => { setPassword(e.target.value); setError(false); }}
          placeholder={t.placeholder}
          autoFocus
          className={`border rounded-xl px-4 py-3 text-[16px] md:text-sm focus:outline-none focus:border-kpn-green focus:ring-1 focus:ring-kpn-green transition-colors ${error ? "border-red-400" : "border-gray-200"}`}
        />
        {error && <p className="text-red-500 text-xs -mt-1">{t.error}</p>}
        <button
          type="submit"
          disabled={loading || !password}
          className="bg-kpn-green text-white rounded-xl py-3 text-sm font-semibold hover:bg-kpn-green-dark transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {loading ? t.loading : t.button}
        </button>
      </form>
    </div>
  );
}
