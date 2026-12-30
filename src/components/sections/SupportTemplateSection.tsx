import type { SupportContent } from "@/schemas/support-areas";
import { SupportReviews } from "./SupportReviews";

type SupportIconKey = SupportContent["items"][number]["icon"];

export const supportIcons: Record<SupportIconKey, { label: string }> = {
    NONE: { label: "Bez ikony" },
    SHIELD: { label: "Tarcza" },
    PUZZLE: { label: "Puzzle" },
    DEVICE: { label: "Urządzenie" },
    HEART: { label: "Serce" },
    BRAIN: { label: "Mózg" },
    PEOPLE: { label: "Ludzie" },
    MESSAGE: { label: "Rozmowa" },
};

export function SupportIconSvg({ icon, className = "size-6" }: { icon: SupportIconKey; className?: string }) {
    if (icon === "NONE") return null;

    return (
        <svg
            aria-hidden="true"
            className={className}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            {icon === "SHIELD" && (
                <path d="M12 3l7.5 3v5.5c0 4.6-3.2 8.4-7.5 9.5-4.3-1.1-7.5-4.9-7.5-9.5V6L12 3z" />
            )}
            {icon === "PUZZLE" && (
                <path d="M11 4a2 2 0 114 0v1a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-1a2 2 0 100 4h1a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-1a2 2 0 10-4 0v1a1 1 0 01-1 1H7a1 1 0 01-1-1v-3a1 1 0 00-1-1H4a2 2 0 110-4h1a1 1 0 001-1V7a1 1 0 011-1h3a1 1 0 001-1V4z" />
            )}
            {icon === "DEVICE" && (
                <>
                    <rect x="7" y="2.5" width="10" height="19" rx="2" />
                    <path d="M11 18h2" />
                </>
            )}
            {icon === "HEART" && (
                <path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0112 7.4a4.3 4.3 0 017.5 2.9c0 5.6-7.5 10.2-7.5 10.2z" />
            )}
            {icon === "BRAIN" && (
                <path d="M12 5a3 3 0 00-5.8 1A3.2 3.2 0 004 9a3.2 3.2 0 001 2.4 3.5 3.5 0 001.2 5.4A3 3 0 0012 18V5zm0 0a3 3 0 015.8 1A3.2 3.2 0 0120 9a3.2 3.2 0 01-1 2.4 3.5 3.5 0 01-1.2 5.4A3 3 0 0112 18" />
            )}
            {icon === "PEOPLE" && (
                <>
                    <circle cx="9" cy="8" r="3" />
                    <path d="M3.5 19a5.5 5.5 0 0111 0" />
                    <circle cx="16.5" cy="9.5" r="2.25" />
                    <path d="M16 14.2a4.5 4.5 0 014.5 4.3" />
                </>
            )}
            {icon === "MESSAGE" && (
                <path d="M21 12a8 8 0 01-11.6 7.1L4 20.5l1.4-4.7A8 8 0 1121 12z" />
            )}
        </svg>
    );
}

const layouts: Record<SupportContent["layout"], string> = {
    CLASSIC: "@xl:grid-cols-2",
    GRID: "@xl:grid-cols-2 @4xl:grid-cols-3",
    LIST: "",
    ACCORDION: "",
};

const cardClass =
    "group min-w-0 rounded-xl border border-beige-dark/20 bg-white/85 p-6 text-graphite shadow-sm backdrop-blur-sm transition-colors hover:border-sage/40 sm:p-8";

function CardIcon({ icon, compact = false }: { icon: SupportIconKey; compact?: boolean }) {
    if (icon === "NONE") return null;
    return (
        <span
            aria-hidden="true"
            className={`flex shrink-0 items-center justify-center rounded-lg bg-beige-light text-sage transition-colors group-hover:bg-sage group-hover:text-white ${
                compact ? "size-10" : "size-12"
            }`}
        >
            <SupportIconSvg icon={icon} className={compact ? "size-5" : "size-6"} />
        </span>
    );
}

export function SupportTemplateSection({ content, id, isPreview = false }: {
    content: SupportContent;
    id?: string;
    isPreview?: boolean;
}) {
    const visibleItems = content.items.filter(item => item.isVisible);
    return (
        <section id={id} className="@container relative w-full overflow-hidden border-t border-beige-dark/20 bg-beige-light px-5 py-12 text-graphite sm:px-8 sm:py-16">
            <div className="pointer-events-none absolute top-0 left-0 h-[420px] w-[420px] -translate-x-1/3 -translate-y-1/3 rounded-full bg-sage/5 blur-3xl" />
            <div className="relative z-10 mx-auto max-w-6xl">
                <header className="mb-10 space-y-3 break-words sm:mb-12">
                    <h2 className="font-serif text-3xl text-graphite sm:text-4xl">{content.title}</h2>
                    {content.description && (
                        <p className="max-w-2xl whitespace-pre-wrap font-light leading-relaxed text-graphite/75">
                            {content.description}
                        </p>
                    )}
                </header>
                {visibleItems.length > 0 && (
                    <ul className={`grid gap-6 ${layouts[content.layout]}`}>
                        {visibleItems.map((item, index) => (
                            <li key={index} className={cardClass}>
                                {content.layout === "ACCORDION" ? (
                                    <details>
                                        <summary className="cursor-pointer break-words rounded focus-visible:ring-2 focus-visible:ring-sage">
                                            <span className="inline-flex max-w-full items-center gap-3 align-middle">
                                                <CardIcon icon={item.icon} compact />
                                                <h3 className="min-w-0 text-lg font-medium text-graphite">{item.title}</h3>
                                            </span>
                                        </summary>
                                        <CardDescription description={item.description} />
                                    </details>
                                ) : (
                                    <div className={content.layout === "LIST" ? "flex items-start gap-5" : "space-y-4"}>
                                        <CardIcon icon={item.icon} />
                                        <div className="min-w-0 break-words">
                                            <h3 className="text-xl font-medium text-graphite">{item.title}</h3>
                                            <CardDescription description={item.description} />
                                        </div>
                                    </div>
                                )}
                            </li>
                        ))}
                    </ul>
                )}
                {content.showReviews && <SupportReviews isPreview={isPreview} />}
            </div>
        </section>
    );
}

function CardDescription({ description }: { description: string }) {
    const blocks: { list: boolean; lines: string[] }[] = [];
    for (const line of description.split(/\r?\n/)) {
        const bullet = line.match(/^\s*-\s+(\S.*)$/);
        const list = Boolean(bullet);
        if (!list && !line.trim()) continue;
        const previous = blocks.at(-1);
        const text = bullet?.[1] ?? line;
        if (previous?.list === list) previous.lines.push(text);
        else blocks.push({ list, lines: [text] });
    }

    return (
        <div className="mt-3 space-y-3 break-words text-sm leading-relaxed text-graphite/70">
            {blocks.map(({ list, lines }, index) => list
                ? (
                    <ul key={index} className="list-disc list-inside space-y-1.5 text-xs text-graphite/60">
                        {lines.map((line, i) => <li key={i}>{line}</li>)}
                    </ul>
                )
                : <p key={index} className="whitespace-pre-wrap">{lines.join("\n")}</p>)}
        </div>
    );
}
