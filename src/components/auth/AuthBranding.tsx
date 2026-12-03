"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { BookOpenCheck, MapPin, Sparkles } from "lucide-react";
import { HERO_PHOTOS } from "@/lib/heroPhotos";

// Shared visual panel for Écoles237 authentication pages. The photography is
// reused from the approved public homepage; no stock or invented school data.
export function AuthBranding({
  tagline = "La plateforme numérique des établissements scolaires du Cameroun.",
}: {
  tagline?: string;
}) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (HERO_PHOTOS.length <= 1) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return;
    const timer = setInterval(() => setActive((i) => (i + 1) % HERO_PHOTOS.length), 6500);
    return () => clearInterval(timer);
  }, []);

  return (
    <section
      aria-label="Bienvenue sur Écoles237"
      className="relative flex min-h-[280px] w-full flex-col justify-between overflow-hidden rounded-[28px] border border-white/50 bg-[#14231E] shadow-[0_28px_80px_-34px_rgba(20,35,30,0.7)] sm:min-h-[330px] lg:min-h-[620px] lg:w-[49%] lg:rounded-[34px]"
    >
      <div className="absolute inset-0">
        {HERO_PHOTOS.map((photo, i) => (
          <div
            key={photo.id}
            aria-hidden={i !== active}
            className={`absolute inset-0 transition-opacity duration-700 ease-out ${i === active ? "opacity-100" : "opacity-0"}`}
          >
            <Image
              src={photo.url}
              alt=""
              fill
              priority={i === 0}
              sizes="(max-width: 1024px) 100vw, 49vw"
              loading={i === 0 ? undefined : "lazy"}
              className={`object-cover ${i === active ? "animate-hero-zoom motion-reduce:animate-none" : ""}`}
            />
          </div>
        ))}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(115deg,rgba(8,30,23,0.91)_0%,rgba(8,30,23,0.7)_48%,rgba(7,155,101,0.18)_100%)]"
        />
        <div aria-hidden="true" className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#BCE5CF]/20 blur-3xl" />
        <div aria-hidden="true" className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-[#079B65]/30 blur-3xl" />
      </div>

      <div className="relative z-10 flex h-full min-h-[280px] flex-col justify-between p-6 sm:min-h-[330px] sm:p-9 lg:min-h-[620px] lg:p-11">
        <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/20 bg-white/[0.11] px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] backdrop-blur-xl">
          <BookOpenCheck size={15} className="text-[#BCE5CF]" aria-hidden="true" />
          Écoles237 <span className="text-white/40">/</span> Renaissance
        </div>

        <div className="max-w-[470px] py-8 lg:py-12">
          <div className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-[#BCE5CF]">
            <Sparkles size={16} aria-hidden="true" />
            Un espace pensé pour votre établissement
          </div>
          <h2 className="font-[family-name:var(--font-fraunces)] text-[clamp(2.2rem,4vw,3.8rem)] font-semibold leading-[1.06] tracking-[-0.035em] text-white [text-wrap:balance]">
            L’école au cœur de chaque réussite.
          </h2>
          <p className="mt-5 max-w-[410px] text-sm leading-7 text-white/80 sm:text-base sm:leading-8">
            {tagline}
          </p>
        </div>

        <div className="flex items-end justify-between gap-4">
          <div className="inline-flex items-center gap-2.5 rounded-2xl border border-white/15 bg-[#101412]/35 px-4 py-3 text-xs text-white/85 shadow-[0_14px_30px_rgba(0,0,0,0.12)] backdrop-blur-xl sm:text-sm">
            <MapPin size={16} className="shrink-0 text-[#BCE5CF]" aria-hidden="true" />
            <span>Au service de la communauté éducative du Cameroun</span>
          </div>
          {HERO_PHOTOS.length > 1 && (
            <div className="flex shrink-0 items-center gap-1.5" aria-label="Photos de présentation">
              {HERO_PHOTOS.map((photo, i) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setActive(i)}
                  aria-label={`Voir la photo ${i + 1}`}
                  aria-current={i === active ? "true" : undefined}
                  className={`h-2 rounded-full transition-all duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${i === active ? "w-7 bg-[#BCE5CF]" : "w-2 bg-white/45 hover:bg-white/75"}`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
