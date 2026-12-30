"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { supportIcons, SupportTemplateSection } from "@/components/sections/SupportTemplateSection";
import { supportTemplateSchema, type SupportContent } from "@/schemas/support-areas";
import { saveTemplate } from "../template-requests";
import { CreatorEditor, CreatorSaveButton, editorFormClass, editorInputClass as inputClass } from "../CreatorEditor";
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
                    <fieldset disabled={saving} className="min-w-0 space-y-5">
                        <label className="block">Nagłówek sekcji
                            <input className={inputClass} value={fields.title} required maxLength={300}
                                   onChange={event => update("title", event.target.value)} />
                        </label>
                        <label className="block">Opis sekcji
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
                        <label className="flex items-start gap-2">
                            <input type="checkbox" className="mt-1" checked={fields.showReviews}
                                   onChange={event => update("showReviews", event.target.checked)} />
                            Pokaż blok opinii ZnanyLekarz
                        </label>
                        <fieldset className="min-w-0 space-y-3">
                            <legend className="font-medium">Karty obszarów wsparcia</legend>
                            {cards.map(({ key, value }, index) => (
                                <fieldset key={key} className="min-w-0 space-y-3 rounded-xl border border-sage/40 p-3">
                                    <legend className="px-1 text-sm font-medium">Karta {index + 1}</legend>
                                    <label className="block">Tytuł karty
                                        <input className={inputClass} required maxLength={200} value={value.title}
                                               onChange={event => updateCard(key, { title: event.target.value })} />
                                    </label>
                                    <label className="block">Opis karty
                                        <textarea className={inputClass} required rows={3} maxLength={2000} value={value.description}
                                                  onChange={event => updateCard(key, { description: event.target.value })} />
                                    </label>
                                    <p className="text-sm text-graphite/80 dark:text-zinc-300">Enter dodaje nowy wiersz. Zacznij wiersz od „- ”, aby dodać punkt listy.</p>
                                    <details className="rounded-xl border border-sage/45 bg-beige-light/40 p-3 dark:border-zinc-600 dark:bg-zinc-900/60">
                                        <summary className="cursor-pointer font-medium">Ikona: {supportIcons[value.icon].label}</summary>
                                        <div className="mt-3 grid grid-cols-2 gap-2">
                                            {(Object.keys(supportIcons) as Card["icon"][]).map(icon => (
                                                <button type="button" key={icon} aria-pressed={icon === value.icon}
                                                        onClick={() => updateCard(key, { icon })}
                                                        className={`rounded-lg border p-2 text-sm ${icon === value.icon
                                                            ? "border-sage bg-sage/25 ring-1 ring-sage dark:text-emerald-100"
                                                            : "border-beige-dark bg-white dark:border-zinc-600 dark:bg-zinc-800"}`}>
                                                    <span aria-hidden="true">{supportIcons[icon].glyph}</span> {supportIcons[icon].label}
                                                </button>
                                            ))}
                                        </div>
                                    </details>
                                    <label className="flex items-center gap-2">
                                        <input type="checkbox" checked={value.isVisible}
                                               onChange={event => updateCard(key, { isVisible: event.target.checked })} />
                                        Pokaż kartę
                                    </label>
                                    <div className="flex flex-wrap gap-3 text-sm">
                                        <button type="button" disabled={index === 0} className="underline disabled:opacity-40"
                                                onClick={() => moveCard(index, -1)}>Przesuń w górę</button>
                                        <button type="button" disabled={index === cards.length - 1} className="underline disabled:opacity-40"
                                                onClick={() => moveCard(index, 1)}>Przesuń w dół</button>
                                        <button type="button" className="text-red-700 underline dark:text-red-300"
                                                onClick={() => setCards(current => current.filter(card => card.key !== key))}>Usuń kartę</button>
                                    </div>
                                </fieldset>
                            ))}
                            <button type="button" disabled={cards.length >= 30} onClick={addCard}
                                    className="rounded-lg border border-sage/50 px-3 py-2 text-sm font-medium disabled:opacity-50">
                                Dodaj kartę
                            </button>
                        </fieldset>
                        {error && <p role="alert" className="text-sm text-red-700 dark:text-red-300">{error}</p>}
                        <CreatorSaveButton saving={saving}>{id ? "Zapisz zmiany" : "Zapisz szkic"}</CreatorSaveButton>
                    </fieldset>
                </form>
            }
        />
    );
}
