"use client";

import Link from "next/link";
import { useState } from "react";
import { Fraunces } from "next/font/google";
import { supabase } from "@/lib/supabase";
import { ArrowRight, Eye, EyeOff, Lock, Mail, ShieldCheck } from "lucide-react";
import { AuthBranding } from "@/components/auth/AuthBranding";
import { getWeakPasswordSignInMessage } from "@/lib/auth/passwordSecurity";
import { SiteHeader, SiteHeaderSpacer } from "@/components/layout/SiteHeader";
import { AnnouncementTicker } from "@/components/hero/AnnouncementTicker";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { useSiteTickerItems } from "@/lib/useSiteTickerItems";

const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal"],
  variable: "--font-fraunces",
  display: "swap",
});

export default function ConnexionPage() {
  const tickerItems = useSiteTickerItems();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [weakPasswordNotice, setWeakPasswordNotice] = useState<string | null>(null);
  const [authenticatedDestination, setAuthenticatedDestination] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const { data, error: authError } = await supabase.auth.signInWithPassword({ email, password });

    if (authError) {
      setError("Email ou mot de passe incorrect.");
      setLoading(false);
      return;
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", data.user.id)
      .single();

    let destination = "/dashboard/ecole";
    if (profile?.role === "platform_admin") {
      destination = "/dashboard/admin";
    } else if (profile?.role === "teacher") {
      destination = "/enseignant";
    } else {
      // Keep the existing school-access check so accounts without an attached
      // school continue to the claim flow instead of an empty dashboard.
      let hasSchool = true;
      try {
        const accessRes = await fetch("/api/establishments/accessible", {
          credentials: "same-origin",
          cache: "no-store",
        });
        if (accessRes.ok) {
          const payload = (await accessRes.json()) as { establishments?: unknown[] };
          hasSchool = (payload.establishments?.length ?? 0) > 0;
        }
      } catch {
        // Network errors do not block a valid sign-in.
      }
      destination = hasSchool ? "/dashboard/ecole" : "/revendiquer";
    }

    const passwordNotice = getWeakPasswordSignInMessage(data.weakPassword);
    if (passwordNotice) {
      setWeakPasswordNotice(passwordNotice);
      setAuthenticatedDestination(destination);
      setLoading(false);
      return;
    }

    // A hard navigation makes the fresh Supabase session cookie available on
    // the first protected request after sign-in.
    window.location.href = destination;
  }

  return (
    <div className={`flex min-h-screen flex-col bg-[#F3F4EF] ${fraunces.variable}`}>
      <SiteHeader />
      <SiteHeaderSpacer />
      <AnnouncementTicker items={tickerItems} />

      <main className="relative isolate flex-1 overflow-hidden bg-[radial-gradient(ellipse_at_78%_12%,rgba(188,229,207,0.56),transparent_33%),radial-gradient(ellipse_at_8%_90%,rgba(7,155,101,0.12),transparent_30%),linear-gradient(135deg,#F3F4EF_0%,#EAF2EC_52%,#F7F8F4_100%)] px-4 py-5 sm:px-6 sm:py-7 lg:px-8 lg:py-8">
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 top-20 h-80 w-80 rounded-full bg-white/70 blur-3xl" />
        <div className="relative mx-auto flex w-full max-w-[1480px] flex-col gap-5 lg:min-h-[640px] lg:flex-row lg:items-stretch lg:gap-7">
          <AuthBranding />

          <section className="flex flex-1 items-center justify-center rounded-[28px] border border-white/80 bg-white/65 px-5 py-8 shadow-[0_28px_80px_-42px_rgba(20,35,30,0.32)] backdrop-blur-2xl sm:px-9 sm:py-10 lg:rounded-[34px] lg:px-10">
            <div className="w-full max-w-[440px]">
              <div className="mb-8">
                <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#079B65]/15 bg-[#079B65]/[0.07] px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.13em] text-[#08794F]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#079B65] shadow-[0_0_0_4px_rgba(7,155,101,0.12)]" />
                  Espace sécurisé
                </div>
                <h1 className="font-[family-name:var(--font-fraunces)] text-[2.35rem] font-semibold leading-tight tracking-[-0.03em] text-[#14231E] sm:text-[2.75rem]">
                  Heureux de vous retrouver.
                </h1>
                <p className="mt-3 max-w-[370px] text-sm leading-6 text-[#52645B] sm:text-base">
                  Connectez-vous pour retrouver l’espace de votre établissement.
                </p>
              </div>

              {weakPasswordNotice ? (
                <div role="status" className="mb-6 rounded-2xl border border-amber-200 bg-amber-50/90 px-4 py-4 text-sm text-amber-950 shadow-sm">
                  <p className="font-semibold">Mot de passe à renforcer</p>
                  <p className="mt-1 leading-relaxed">{weakPasswordNotice}</p>
                  <button
                    type="button"
                    onClick={() => { window.location.href = authenticatedDestination; }}
                    className="mt-4 inline-flex items-center gap-2 font-bold underline underline-offset-4"
                  >
                    Continuer vers mon espace <ArrowRight size={14} />
                  </button>
                </div>
              ) : null}

              {error && !weakPasswordNotice && (
                <div role="alert" className="mb-6 rounded-2xl border border-rose-200 bg-rose-50/90 px-4 py-3 text-sm font-medium text-rose-800">
                  {error}
                </div>
              )}

              {!weakPasswordNotice ? (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label htmlFor="email" className="mb-2 block text-xs font-bold uppercase tracking-[0.1em] text-[#52645B]">
                      Adresse e-mail
                    </label>
                    <div className="relative">
                      <Mail size={18} aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#779087]" />
                      <input
                        id="email"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="votre@email.com"
                        className="h-[58px] w-full rounded-2xl border border-[#D9E5DC] bg-white/80 pl-12 pr-4 text-sm text-[#14231E] shadow-[inset_0_1px_2px_rgba(20,35,30,0.03)] outline-none transition duration-200 placeholder:text-[#85968D] hover:border-[#B6D5C2] focus:border-[#079B65] focus:bg-white focus:ring-4 focus:ring-[#079B65]/10"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <label htmlFor="password" className="block text-xs font-bold uppercase tracking-[0.1em] text-[#52645B]">
                        Mot de passe
                      </label>
                      <Link href="/auth/mot-de-passe-oublie" className="text-xs font-semibold text-[#08794F] transition hover:text-[#065F3D] hover:underline hover:underline-offset-4">
                        Mot de passe oublié ?
                      </Link>
                    </div>
                    <div className="relative">
                      <Lock size={18} aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#779087]" />
                      <input
                        id="password"
                        type={showPwd ? "text" : "password"}
                        autoComplete="current-password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Saisissez votre mot de passe"
                        className="h-[58px] w-full rounded-2xl border border-[#D9E5DC] bg-white/80 pl-12 pr-12 text-sm text-[#14231E] shadow-[inset_0_1px_2px_rgba(20,35,30,0.03)] outline-none transition duration-200 placeholder:text-[#85968D] hover:border-[#B6D5C2] focus:border-[#079B65] focus:bg-white focus:ring-4 focus:ring-[#079B65]/10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPwd(!showPwd)}
                        aria-label={showPwd ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-lg p-2 text-[#70847A] transition hover:bg-[#EAF2EC] hover:text-[#14231E] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#079B65]"
                      >
                        {showPwd ? <EyeOff size={17} /> : <Eye size={17} />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="group mt-2 flex h-[58px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#079B65] to-[#08794F] text-sm font-bold text-white shadow-[0_14px_28px_-12px_rgba(7,155,101,0.72)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_32px_-12px_rgba(7,155,101,0.65)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#079B65] disabled:cursor-wait disabled:opacity-60"
                  >
                    {loading ? (
                      <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/35 border-t-white" />
                        Connexion en cours…
                      </>
                    ) : (
                      <>Se connecter <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" /></>
                    )}
                  </button>
                </form>
              ) : null}

              <div className="my-7 flex items-center gap-4" aria-hidden="true">
                <span className="h-px flex-1 bg-[#DDE7DF]" />
                <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#82928A]">Première visite ?</span>
                <span className="h-px flex-1 bg-[#DDE7DF]" />
              </div>

              <Link
                href="/auth/inscription"
                className="flex h-[54px] w-full items-center justify-center rounded-2xl border border-[#BDD7C5] bg-white/50 text-sm font-bold text-[#176143] transition duration-200 hover:border-[#079B65] hover:bg-white hover:shadow-[0_8px_20px_-14px_rgba(20,35,30,0.35)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#079B65]"
              >
                Créer un compte établissement
              </Link>

              <p className="mt-7 flex items-center justify-center gap-2 text-xs text-[#64776D]">
                <ShieldCheck size={15} className="text-[#079B65]" aria-hidden="true" />
                Vos accès restent protégés et confidentiels.
              </p>
            </div>
          </section>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
