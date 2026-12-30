"use client";

import { useSettings } from "@/context/SettingsContext";

export function SupportReviews({ isPreview = false }: { isPreview?: boolean }) {
    const settings = useSettings();
    return (
        <div className="@container relative mt-8 overflow-hidden rounded-2xl border border-beige-dark/30 bg-white/90 p-5 shadow-sm backdrop-blur-sm sm:p-8">
            <div className="absolute top-0 right-0 w-64 h-64 bg-sage/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4"></div>

            <div className="relative z-10 flex flex-col items-center justify-between gap-6 @2xl:flex-row">

                <div className="flex min-w-0 flex-col gap-3 text-center @2xl:text-left">
                    <h3 className="font-serif text-2xl text-graphite">Dbam o Twoje zaufanie</h3>
                    <p className="max-w-lg text-graphite/80">
                        Opinie moich pacjentów są dla mnie najważniejszą wizytówką. Sprawdź zweryfikowane
                        komentarze na moim profilu.
                    </p>

                    <div className="mt-1 flex flex-wrap items-center justify-center gap-1 text-teal-700 @2xl:justify-start">
                        {[1, 2, 3, 4, 5].map(i => (
                            <svg key={i} aria-hidden="true" className="size-5 fill-current" viewBox="0 0 20 20">
                                <path
                                    d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                            </svg>
                        ))}
                        <span className="ml-2 text-sm font-medium text-graphite/80">5.0 / 5.0</span>
                    </div>
                </div>

                <a
                    href={settings?.znanyLekarzUrl || "https://www.znanylekarz.pl/paulina-kawka-mirek/psycholog/wronki"}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={isPreview ? -1 : undefined}
                    aria-disabled={isPreview || undefined}
                    onClick={isPreview ? event => event.preventDefault() : undefined}
                    className={`flex max-w-full items-center gap-2 rounded-xl border border-teal-700 bg-white px-4 py-3 font-medium text-teal-800 hover:bg-teal-50 ${
                        isPreview ? "pointer-events-none" : ""
                    }`}
                >
                    <span>Przejdź do ZnanyLekarz.pl</span>
                    <svg aria-hidden="true" className="size-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                              d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/>
                    </svg>
                </a>

            </div>
        </div>
    );
}
