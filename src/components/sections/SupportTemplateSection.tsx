import type { SupportContent } from "@/schemas/support-areas";
import { SupportReviews } from "./SupportReviews";

export const supportIcons: Record<SupportContent["items"][number]["icon"], { label: string; glyph: string }> = {
    NONE: { label: "Bez ikony", glyph: "" },
    SHIELD: { label: "Tarcza", glyph: "🛡️" },
    PUZZLE: { label: "Puzzle", glyph: "🧩" },
    DEVICE: { label: "Urządzenie", glyph: "📱" },
    HEART: { label: "Serce", glyph: "♡" },
    BRAIN: { label: "Mózg", glyph: "🧠" },
    PEOPLE: { label: "Ludzie", glyph: "👥" },
    MESSAGE: { label: "Rozmowa", glyph: "💬" },
};

const layouts: Record<SupportContent["layout"], string> = {
    CLASSIC: "@xl:grid-cols-2",
    GRID: "@xl:grid-cols-2 @4xl:grid-cols-3",
    LIST: "",
    ACCORDION: "",
};

const cardClass = "min-w-0 rounded-xl border border-sage/20 bg-white p-5 text-graphite shadow-sm";

function CardIcon({ icon }: { icon: SupportContent["items"][number]["icon"] }) {
    const glyph = supportIcons[icon].glyph;
    return glyph && <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-lg bg-sage/15 text-xl">{glyph}</span>;
}

export function SupportTemplateSection({ content, id, isPreview = false }: {
    content: SupportContent;
    id?: string;
    isPreview?: boolean;
}) {
    const visibleItems = content.items.filter(item => item.isVisible);
    return (
        <section id={id} className="@container w-full bg-beige-light px-4 py-10 text-graphite sm:px-7">
            <div className="mx-auto max-w-6xl">
                <header className="mb-6 space-y-3 break-words">
                    <h2 className="font-serif text-3xl">{content.title}</h2>
                    {content.description && <p className="max-w-2xl whitespace-pre-wrap text-graphite/80">{content.description}</p>}
                </header>
                {visibleItems.length > 0 && (
                    <ul className={`grid gap-4 ${layouts[content.layout]}`}>
                        {visibleItems.map((item, index) => (
                            <li key={index} className={cardClass}>
                                {content.layout === "ACCORDION" ? (
                                    <details>
                                        <summary className="cursor-pointer break-words rounded focus-visible:ring-2 focus-visible:ring-sage">
                                            <span className="inline-flex max-w-full items-center gap-3 align-middle">
                                                <CardIcon icon={item.icon} />
                                                <h3 className="min-w-0 text-base font-semibold">{item.title}</h3>
                                            </span>
                                        </summary>
                                        <CardDescription description={item.description} />
                                    </details>
                                ) : (
                                    <div className={content.layout === "LIST" ? "flex gap-4" : "space-y-3"}>
                                        <CardIcon icon={item.icon} />
                                        <div className="min-w-0 break-words">
                                            <h3 className="text-lg font-semibold">{item.title}</h3>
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
        <div className="mt-2 space-y-2 break-words text-sm leading-relaxed text-graphite/80">
            {blocks.map(({ list, lines }, index) => list
                ? <ul key={index} className="list-disc space-y-1 pl-5">{lines.map((line, i) => <li key={i}>{line}</li>)}</ul>
                : <p key={index} className="whitespace-pre-wrap">{lines.join("\n")}</p>)}
        </div>
    );
}
