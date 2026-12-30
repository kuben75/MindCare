"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { supportIcons, SupportIconSvg, SupportTemplateSection } from "@/components/sections/SupportTemplateSection";
import { supportTemplateSchema, type SupportContent } from "@/schemas/support-areas";
import { saveTemplate } from "../template-requests";
import {
    CreatorEditor,
    CreatorSaveButton,
    editorFormClass,
    editorInputClass as inputClass,
    editorLabelClass,
    editorSectionTitleClass,
} from "../CreatorEditor";
import { VisualChoices } from "../VisualChoices";

type Card = SupportContent["items"][number];
type EditorCard = { key: number; value: Card };
type SectionFields = Omit<SupportContent, "items">;

const path = "/admin/dashboard/landing/support-areas";

export default function SupportForm({ initial, id, isActive }: {
    initial?: SupportContent;
    id?: string;
    isActive?: boolean;
}) {
    const [fields, setFields] = useState<SectionFields>({
        title: initial?.title ?? "",
        description: initial?.description ?? "",
        layout: initial?.layout ?? "CLASSIC",
        showReviews: initial?.showReviews ?? true,
    });
    const [cards, setCards] = useState<EditorCard[]>(() =>
        (initial?.items ?? []).map((value, key) => ({ key, value })),
    );
    const nextKey = useRef(cards.length);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const router = useRouter();
    const content = { ...fields, items: cards.map(card => card.value) };

    function update<K extends keyof SectionFields>(key: K, value: SectionFields[K]) {
        setFields(current => ({ ...current, [key]: value }));
    }

    function addCard() {
        const key = nextKey.current++;
        setCards(current => [...current, {
            key,
            value: { title: "", description: "", icon: "NONE", isVisible: true },
        }]);
    }

    function updateCard(key: number, patch: Partial<Card>) {
        setCards(current => current.map(card => card.key === key
            ? { ...card, value: { ...card.value, ...patch } } : card));
    }

    function moveCard(index: number, step: -1 | 1) {
        setCards(current => {
            const target = index + step;
            if (target < 0 || target >= current.length) return current;
            const reordered = [...current];
            const [card] = reordered.splice(index, 1);
            reordered.splice(target, 0, card);
            return reordered;
        });
    }

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (saving) return;
        setError("");
        const result = supportTemplateSchema.safeParse(content);
        if (!result.success) {
            setError(result.error.issues[0]?.message ?? "Sprawdź dane szablonu.");
            return;
        }
        setSaving(true);
        try {
            await saveTemplate("support-areas", result.data, id);
            router.push(path);
            router.refresh();
        } catch (error) {
            setError(error instanceof Error ? error.message : "Nie udało się zapisać szablonu.");
            setSaving(false);
        }
    }

    return (
        <CreatorEditor
            section="support-areas"
            title={id ? "Edytuj obszary wsparcia" : "Nowy szablon obszarów wsparcia"}
            notice={isActive ? "Zapis zmian zaktualizuje opublikowaną sekcję na stronie głównej." : undefined}
            preview={<SupportTemplateSection content={content} isPreview />}
            form={
                <form onSubmit={submit} className={editorFormClass}>
                    <fieldset disabled={saving} className="min-w-0 space-y-6">
                        <div className="space-y-4">
                            <p className={editorSectionTitleClass}>Treść sekcji</p>
                            <label className={editorLabelClass}>Nagłówek sekcji
                                <input className={inputClass} value={fields.title} required maxLength={300}
                                       onChange={event => update("title", event.target.value)} />
                            </label>
                            <label className={editorLabelClass}>Opis sekcji
                                <textarea className={inputClass} value={fields.description} rows={3} maxLength={3000}
                                          onChange={event => update("description", event.target.value)} />
                            </label>
                            <VisualChoices<SupportContent["layout"]> label="Układ kart" value={fields.layout}
                                onChange={value => update("layout", value)} options={[
                                    { value: "CLASSIC", label: "Dwie kolumny", diagram: "classic" },
                                    { value: "GRID", label: "Siatka", diagram: "grid" },
                                    { value: "LIST", label: "Lista", diagram: "list" },
                                    { value: "ACCORDION", label: "Rozwijane karty", diagram: "accordion" },
                                ]} />
                            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-beige-dark/40 bg-beige-light/30 px-3.5 py-2.5 text-sm font-medium transition-colors hover:border-sage/50 dark:border-zinc-700 dark:bg-zinc-900/50">
                                <input type="checkbox" className="size-4 rounded accent-sage" checked={fields.showReviews}
                                       onChange={event => update("showReviews", event.target.checked)} />
                                Pokaż blok opinii ZnanyLekarz
                            </label>
                        </div>

                        <hr className="border-beige-dark/30 dark:border-zinc-700" />

                        <fieldset className="min-w-0 space-y-4">
                            <div className="flex items-center justify-between gap-2">
                                <legend className={editorSectionTitleClass}>Karty obszarów wsparcia ({cards.length}/30)</legend>
                            </div>
                            {cards.map(({ key, value }, index) => (
                                <fieldset
                                    key={key}
                                    className="min-w-0 space-y-4 rounded-2xl border border-beige-dark/50 bg-beige-light/20 p-4 transition-colors hover:border-sage/50 dark:border-zinc-700 dark:bg-zinc-900/40"
                                >
                                    <legend className="sr-only">Karta {index + 1}</legend>
                                    <div className="flex items-center justify-between gap-2 border-b border-beige-dark/30 pb-2.5 dark:border-zinc-700/80">
                                        <div className="flex min-w-0 items-center gap-2.5">
                                            <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-md bg-sage/15 text-xs font-semibold text-sage dark:bg-emerald-400/15 dark:text-emerald-300">
                                                {index + 1}
                                            </span>
                                            <span className="truncate text-sm font-semibold text-graphite dark:text-zinc-100">
                                                {value.title.trim() || `Karta ${index + 1}`}
                                            </span>
                                        </div>
                                        <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                                            value.isVisible
                                                ? "bg-sage/15 text-graphite dark:bg-emerald-500/15 dark:text-emerald-200"
                                                : "bg-beige-dark/40 text-graphite/60 dark:bg-zinc-700 dark:text-zinc-400"
                                        }`}>
                                            {value.isVisible ? "Widoczna" : "Ukryta"}
                                        </span>
                                    </div>

                                    <label className={editorLabelClass}>Tytuł karty
                                        <input className={inputClass} required maxLength={200} value={value.title}
                                               onChange={event => updateCard(key, { title: event.target.value })} />
                                    </label>
                                    <label className={editorLabelClass}>Opis karty
                                        <textarea className={inputClass} required rows={4} maxLength={2000} value={value.description}
                                                  onChange={event => updateCard(key, { description: event.target.value })} />
                                    </label>
                                    <p className="-mt-2 text-xs text-graphite/65 dark:text-zinc-400">
                                        Enter dodaje nowy wiersz. Zacznij wiersz od „- ”, aby dodać punkt listy.
                                    </p>

                                    <details className="group rounded-xl border border-beige-dark/50 bg-white/80 p-3 dark:border-zinc-700 dark:bg-zinc-800/70">
                                        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-sm font-medium text-graphite dark:text-zinc-100">
                                            <span className="inline-flex items-center gap-2.5">
                                                <span className="flex size-8 items-center justify-center rounded-lg bg-beige-light text-sage dark:bg-zinc-700 dark:text-emerald-300">
                                                    {value.icon === "NONE" ? (
                                                        <span className="text-xs text-graphite/50 dark:text-zinc-400">—</span>
                                                    ) : (
                                                        <SupportIconSvg icon={value.icon} className="size-4" />
                                                    )}
                                                </span>
                                                <span>Ikona: {supportIcons[value.icon].label}</span>
                                            </span>
                                            <svg aria-hidden="true" className="size-4 text-graphite/50 transition-transform group-open:rotate-180 dark:text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.75}>
                                                <path strokeLinecap="round" strokeLinejoin="round" d="m19 9-7 7-7-7" />
                                            </svg>
                                        </summary>
                                        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                                            {(Object.keys(supportIcons) as Card["icon"][]).map(icon => (
                                                <button
                                                    type="button"
                                                    key={icon}
                                                    aria-pressed={icon === value.icon}
                                                    onClick={() => updateCard(key, { icon })}
                                                    className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border px-2 py-2.5 text-xs font-medium transition-colors ${
                                                        icon === value.icon
                                                            ? "border-sage bg-sage/15 text-graphite ring-1 ring-sage dark:border-emerald-400/70 dark:bg-emerald-400/15 dark:text-emerald-100"
                                                            : "border-beige-dark/50 bg-beige-light/30 text-graphite/80 hover:border-sage/60 dark:border-zinc-600 dark:bg-zinc-900/60 dark:text-zinc-200"
                                                    }`}
                                                >
                                                    <span className={`flex size-8 items-center justify-center rounded-lg ${
                                                        icon === value.icon
                                                            ? "bg-sage text-white"
                                                            : "bg-white text-sage dark:bg-zinc-800 dark:text-emerald-300"
                                                    }`}>
                                                        {icon === "NONE" ? (
                                                            <span aria-hidden="true" className="text-xs opacity-60">—</span>
                                                        ) : (
                                                            <SupportIconSvg icon={icon} className="size-4" />
                                                        )}
                                                    </span>
                                                    <span>{supportIcons[icon].label}</span>
                                                </button>
                                            ))}
                                        </div>
                                    </details>

                                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                                        <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-graphite/85 dark:text-zinc-200">
                                            <input type="checkbox" className="size-4 rounded accent-sage" checked={value.isVisible}
                                                   onChange={event => updateCard(key, { isVisible: event.target.checked })} />
                                            Pokaż kartę
                                        </label>
                                        <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium">
                                            <button
                                                type="button"
                                                disabled={index === 0}
                                                className="rounded-lg border border-beige-dark/60 bg-white px-2.5 py-1.5 text-graphite transition-colors hover:border-sage hover:text-sage disabled:opacity-40 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-200"
                                                onClick={() => moveCard(index, -1)}
                                            >
                                                Przesuń w górę
                                            </button>
                                            <button
                                                type="button"
                                                disabled={index === cards.length - 1}
                                                className="rounded-lg border border-beige-dark/60 bg-white px-2.5 py-1.5 text-graphite transition-colors hover:border-sage hover:text-sage disabled:opacity-40 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-200"
                                                onClick={() => moveCard(index, 1)}
                                            >
                                                Przesuń w dół
                                            </button>
                                            <button
                                                type="button"
                                                className="rounded-lg border border-red-200 bg-red-50/70 px-2.5 py-1.5 text-red-700 transition-colors hover:bg-red-100 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300 dark:hover:bg-red-950/70"
                                                onClick={() => setCards(current => current.filter(card => card.key !== key))}
                                            >
                                                Usuń kartę
                                            </button>
                                        </div>
                                    </div>
                                </fieldset>
                            ))}
                            <button
                                type="button"
                                disabled={cards.length >= 30}
                                onClick={addCard}
                                className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-sage/60 bg-sage/5 px-4 py-3 text-sm font-medium text-graphite transition-colors hover:border-sage hover:bg-sage/10 disabled:opacity-50 dark:text-zinc-100"
                            >
                                <svg aria-hidden="true" className="size-4 text-sage dark:text-emerald-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                                </svg>
                                Dodaj kartę
                            </button>
                        </fieldset>

                        {error && (
                            <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
                                {error}
                            </p>
                        )}
                        <div className="border-t border-beige-dark/30 pt-4 dark:border-zinc-700">
                            <CreatorSaveButton saving={saving}>{id ? "Zapisz zmiany" : "Zapisz szkic"}</CreatorSaveButton>
                        </div>
                    </fieldset>
                </form>
            }
        />
    );
}
