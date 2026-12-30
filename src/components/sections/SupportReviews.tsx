"use client";

import { useSettings } from "@/context/SettingsContext";

export function SupportReviews() {
    const settings = useSettings();
    return (
        <div className="relative bg-white/90 backdrop-blur-sm p-8 mt-8 md:mt-12 md:p-10 rounded-2xl shadow-sm border border-beige-dark/20 overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-sage/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4"></div>

            <div className="flex flex-col md:flex-row items-center justify-between gap-8 relative z-10">

                <div className="flex flex-col gap-3 text-center md:text-left">
                    <h3 className="text-2xl text-graphite font-serif">Dbam o Twoje zaufanie</h3>
                    <p className="text-graphite/70 font-light max-w-lg">
                        Opinie moich pacjentów są dla mnie najważniejszą wizytówką. Sprawdź zweryfikowane
                        komentarze na moim profilu.
                    </p>

                    <div className="flex justify-center md:justify-start gap-1 text-[#00b39b] mt-1">
                        {[1, 2, 3, 4, 5].map(i => (
                            <svg key={i} className="w-5 h-5 fill-current" viewBox="0 0 20 20">
                                <path
                                    d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                            </svg>
                        ))}
                        <span className="text-graphite/60 text-sm ml-2 font-medium">5.0 / 5.0</span>
                    </div>
                </div>

                <a
                    href={settings?.znanyLekarzUrl || "https://www.znanylekarz.pl/paulina-kawka-mirek/psycholog/wronki"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-8 py-3 bg-white border border-[#00b39b] text-[#00b39b] hover:bg-[#00b39b] hover:text-white rounded-md transition-all font-medium shadow-sm flex items-center gap-2"
                >
                    <span>Przejdź do ZnanyLekarz.pl</span>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                              d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/>
                    </svg>
                </a>

            </div>
        </div>
    );
}
