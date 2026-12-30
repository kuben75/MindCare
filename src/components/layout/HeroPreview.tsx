"use client";
import Image from "next/image";
import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { THeroProps } from "@/types/hero";
import { useSettings } from "@/context/SettingsContext";

export const HeroPreview = ({
                                title,
                                subtitle,
                                imageUrl,
                                layout,
                                imageStyle,
                                showPrimaryButton = true,
                                primaryButtonText = "Poznaj moje podejście",
                                primaryButtonLink = "/#o-mnie",
                                showZnanyLekarz = true,
                                isPreview = false,
                            }: THeroProps) => {
    const settings = useSettings();

    const getAspectRatioClass = () => {
        if (imageStyle === "VERTICAL") return "aspect-[3/4]";
        if (imageStyle === "SQUARE") return "aspect-square";
        return "aspect-[3/2]";
    };

    // Renders the title as React nodes (never raw HTML): `*text*` → emphasis, `\n` → <br/>.
    const renderTitle = (rawText: string): ReactNode => {
        if (!rawText) return "Wpisz tytuł...";

        const withLineBreaks = (text: string, keyPrefix: string) =>
            text.split("\n").map((line, i) => (
                <Fragment key={`${keyPrefix}-${i}`}>
                    {i > 0 && <br/>}
                    {line}
                </Fragment>
            ));

        // With a capture group, split() puts the emphasized fragments at odd indices.
        return rawText.split(/\*([\s\S]*?)\*/).map((part, i) =>
            i % 2 === 1 ? (
                <span key={i} className="text-sage font-medium italic">
                    {withLineBreaks(part, `e${i}`)}
                </span>
            ) : (
                <Fragment key={i}>{withLineBreaks(part, `t${i}`)}</Fragment>
            )
        );
    };

    return (
        <section className="@container relative w-full pt-28 pb-16 md:pt-40 md:pb-24 bg-beige-light overflow-hidden">
            <div className="absolute top-20 left-10 w-72 h-72 bg-sage/10 rounded-full blur-3xl -z-10"></div>

            <div
                className={`max-w-7xl mx-auto px-4 sm:px-6 md:px-8 flex flex-col items-center relative z-10 gap-6 @4xl:gap-0 ${
                    layout === "TEXT_LEFT" ? "@4xl:flex-row-reverse" : "@4xl:flex-row"
                }`}
            >
                <div
                    className={`w-full @4xl:w-[55%] relative rounded-2xl overflow-hidden shadow-lg border-4 sm:border-[6px] border-beige-dark/30 bg-beige-dark z-10 ${getAspectRatioClass()}`}
                >
                    <Image
                        src={imageUrl || "/photo-horizontal.jpg"}
                        alt="Paulina Kawka-Mirek"
                        fill
                        unoptimized={Boolean(imageUrl?.startsWith("blob:"))}
                        className="object-cover object-center"
                        priority
                    />
                </div>

                <div
                    className={`w-full @4xl:w-[50%] bg-beige-light @4xl:bg-beige-light/95 @4xl:backdrop-blur-md p-6 sm:p-8 @4xl:p-12 rounded-2xl @4xl:shadow-xl relative z-20 border border-beige-dark/30 @4xl:border-beige-dark/50 ${
                        layout === "TEXT_LEFT" ? "@4xl:-mr-16" : "@4xl:-ml-16"
                    }`}
                >
                    <h1
                        className="text-3xl sm:text-5xl lg:text-5xl text-graphite font-light leading-[1.2] sm:leading-[1.15] tracking-wide"
                    >
                        {renderTitle(title)}
                    </h1>

                    <p className="mt-4 sm:mt-6 text-base sm:text-lg text-graphite/90 font-light leading-relaxed">
                        {subtitle || "Tutaj pojawi się podtytuł..."}
                    </p>

                    <div className="mt-8 sm:mt-10 flex flex-col gap-4 sm:gap-5">
                        {showPrimaryButton && (
                            <Link
                                href={primaryButtonLink}
                                tabIndex={isPreview ? -1 : undefined}
                                aria-disabled={isPreview || undefined}
                                onClick={isPreview ? event => event.preventDefault() : undefined}
                                className={`group relative inline-flex items-center gap-3 sm:gap-4 text-graphite font-medium text-base sm:text-lg tracking-wide hover:text-sage transition-colors duration-300 w-fit max-w-full ${
                                    isPreview ? "pointer-events-none" : ""
                                }`}
                            >
                                <span>{primaryButtonText}</span>
                                <svg
                                    className="w-5 h-5 sm:w-6 sm:h-6 shrink-0 transform group-hover:translate-x-2 transition-transform duration-300"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                                </svg>
                                <span className="absolute -bottom-1 sm:-bottom-2 left-0 w-0 h-[1px] bg-sage transition-all duration-300 group-hover:w-full"></span>
                            </Link>
                        )}

                        {showZnanyLekarz && (
                            <a
                                href={settings?.znanyLekarzUrl || "https://www.znanylekarz.pl/paulina-kawka-mirek/psycholog/wronki"}
                                tabIndex={isPreview ? -1 : undefined}
                                aria-disabled={isPreview || undefined}
                                onClick={isPreview ? event => event.preventDefault() : undefined}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`flex flex-wrap items-center gap-2 sm:gap-3 text-xs sm:text-sm text-graphite/70 hover:text-sage transition-colors w-fit max-w-full group mt-1 sm:mt-2 ${
                                    isPreview ? "pointer-events-none" : ""
                                }`}
                            >
                                <div className="flex shrink-0 text-[#00b39b] group-hover:opacity-80 transition-opacity">
                                    {[1, 2, 3, 4, 5].map((i) => (
                                        <svg key={i} className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                        </svg>
                                    ))}
                                </div>
                                <span className="border-b border-transparent group-hover:border-sage transition-colors">
                                    Sprawdź opinie na <strong>ZnanyLekarz.pl</strong>
                                </span>
                            </a>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
};
