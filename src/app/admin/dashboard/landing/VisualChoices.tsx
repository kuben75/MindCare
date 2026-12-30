export type ChoiceDiagram = "text-left" | "text-right" | "centered" | "text-only"
    | "wide" | "square" | "portrait" | "classic" | "grid" | "list" | "accordion";

const photo = "rounded bg-sage/55 dark:bg-emerald-300/60";
const line = "h-1.5 rounded-full bg-graphite/35 dark:bg-zinc-300/65";

function Diagram({ kind }: { kind: ChoiceDiagram }) {
    if (kind === "wide" || kind === "square" || kind === "portrait") {
        const size = { wide: "h-7 w-12", square: "size-9", portrait: "h-10 w-7" };
        return <span className={`${photo} ${size[kind]}`} />;
    }

    if (kind === "text-left" || kind === "text-right" || kind === "centered" || kind === "text-only") {
        return (
            <span className={`flex w-full max-w-24 items-center justify-center gap-2
                ${kind === "centered" ? "flex-col" : ""} ${kind === "text-right" ? "flex-row-reverse" : ""}`}>
                <span className={`w-10 space-y-1.5 ${kind === "centered" ? "order-last" : ""}`}>
                    <span className={`block ${line}`} />
                    <span className={`block w-3/4 ${line}`} />
                </span>
                {kind !== "text-only" && <span className={`${photo} ${kind === "centered" ? "h-4 w-10" : "h-8 w-8"}`} />}
            </span>
        );
    }

    const grid = kind === "grid" || kind === "classic";
    return (
        <span className={`grid w-full max-w-20 gap-1 ${kind === "grid" ? "grid-cols-3" : kind === "classic" ? "grid-cols-2" : ""}`}>
            {Array.from({ length: kind === "grid" ? 6 : grid ? 4 : 3 }, (_, index) => (
                <span key={index} className={`flex items-center justify-between ${photo} ${grid ? "h-3.5" : "h-2.5 px-1"}`}>
                    {kind === "accordion" && <span className="ml-auto text-[9px] leading-none">+</span>}
                </span>
            ))}
        </span>
    );
}

export function VisualChoices<Value extends string>({ label, value, options, onChange }: {
    label: string;
    value: Value;
    options: readonly { value: Value; label: string; diagram: ChoiceDiagram }[];
    onChange: (value: Value) => void;
}) {
    return (
        <fieldset className="min-w-0 space-y-2">
            <legend className="font-semibold">{label}</legend>
            <div className="grid grid-cols-2 gap-2 min-[420px]:grid-cols-3">
                {options.map(option => (
                    <button key={option.value} type="button" aria-pressed={option.value === value}
                            onClick={() => onChange(option.value)}
                            className={`flex min-w-0 flex-col items-center gap-2 rounded-xl border p-2 text-center text-sm font-medium
                                focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage
                                ${option.value === value
                                    ? "border-sage bg-sage/20 text-graphite ring-1 ring-sage dark:bg-emerald-400/15 dark:text-emerald-100"
                                    : "border-beige-dark bg-beige-light/40 hover:border-sage dark:border-zinc-600 dark:bg-zinc-900/70 dark:text-zinc-100 dark:hover:border-sage"}`}>
                        <span aria-hidden="true" className="grid h-12 w-full place-items-center rounded-lg bg-white/70 dark:bg-zinc-950/40">
                            <Diagram kind={option.diagram} />
                        </span>
                        <span>{option.label}</span>
                    </button>
                ))}
            </div>
        </fieldset>
    );
}
