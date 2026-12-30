"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AboutTemplateSection } from "@/components/sections/AboutTemplateSection";
import { uploadImage } from "@/lib/image-upload";
import { aboutTemplateSchema, type AboutContent } from "@/schemas/about";
import { saveTemplate } from "../template-requests";

const emptyContent = aboutTemplateSchema.partial({ title: true, biographyHtml: true }).parse({});
const inputClass = "block w-full rounded-lg border border-sage/50 bg-white p-2 dark:bg-zinc-900";
const layouts: Record<AboutContent["layout"], string> = {
    TEXT_LEFT: "Tekst po lewej",
    TEXT_RIGHT: "Tekst po prawej",
    CENTERED: "Wyśrodkowany",
    MINIMAL: "Minimalistyczny",
};
const visibility = {
    showImage: "Pokaż zdjęcie",
    showQuote: "Pokaż cytat",
    showQualifications: "Pokaż kwalifikacje",
    showMemberships: "Pokaż członkostwo",
} as const;

export default function AboutForm({ initial, id, isActive }: {
    initial?: AboutContent;
    id?: string;
    isActive?: boolean;
}) {
    const [content, setContent] = useState<AboutContent>(
        initial ?? { ...emptyContent, title: "", biographyHtml: "" },
    );
    const [file, setFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const biography = useRef<HTMLTextAreaElement>(null);
    const router = useRouter();

    useEffect(() => () => {
        if (previewUrl) URL.revokeObjectURL(previewUrl);
    }, [previewUrl]);

    function update<K extends keyof AboutContent>(key: K, value: AboutContent[K]) {
        setContent(current => ({ ...current, [key]: value }));
    }

    function chooseFile(value: File | null) {
        setFile(value);
        setPreviewUrl(value ? URL.createObjectURL(value) : null);
    }

    function format(open: string, close: string, placeholder: string) {
        const field = biography.current;
        if (!field) return;
        const { selectionStart, selectionEnd } = field;
        const selected = field.value.slice(selectionStart, selectionEnd) || placeholder;
        field.setRangeText(open + selected + close, selectionStart, selectionEnd, "select");
        update("biographyHtml", field.value);
        field.focus();
        field.setSelectionRange(selectionStart + open.length, selectionStart + open.length + selected.length);
    }

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (saving) return;
        setError("");
        const result = aboutTemplateSchema.safeParse({
            ...content,
            qualifications: content.qualifications.map(label => label.trim()).filter(Boolean),
        });
        if (!result.success) {
            setError(result.error.issues[0]?.message ?? "Sprawdź dane szablonu.");
            return;
        }
        setSaving(true);
        try {
            const imageUrl = file ? await uploadImage(file) : result.data.imageUrl;
            if (file) {
                update("imageUrl", imageUrl);
                chooseFile(null);
            }
            await saveTemplate("about", { ...result.data, imageUrl }, id);
            router.push("/admin/dashboard/landing/about");
            router.refresh();
        } catch (error) {
            setError(error instanceof Error ? error.message : "Nie udało się zapisać szablonu.");
            setSaving(false);
        }
    }

    return (
        <div className="mx-auto max-w-[90rem] space-y-5">
            <Link href="/admin/dashboard/landing/about" className="text-sm underline underline-offset-4">Wróć do szablonów</Link>
            <h1 className="font-serif text-3xl">{id ? "Edytuj szablon „O mnie”" : "Nowy szablon „O mnie”"}</h1>
            {isActive && <p className="text-sm">Zapis zmian zaktualizuje opublikowaną sekcję na stronie głównej.</p>}
            <a href="#about-preview" className="inline-block text-sm underline underline-offset-4 xl:hidden">Przejdź do podglądu</a>
            <div className="grid items-start gap-6 xl:grid-cols-[minmax(19rem,24rem)_minmax(0,1fr)]">
                <form onSubmit={submit} className="rounded-2xl bg-white p-4 shadow-sm dark:bg-zinc-800 sm:p-5">
                    <fieldset disabled={saving} className="min-w-0 space-y-5">
                        <label className="block">Nagłówek
                            <input className={inputClass} required maxLength={300} value={content.title}
                                   onChange={event => update("title", event.target.value)} />
                        </label>
                        <label className="block">Wyróżniona część nagłówka
                            <input className={inputClass} maxLength={300} value={content.highlightedTitle}
                                   onChange={event => update("highlightedTitle", event.target.value)} />
                        </label>
                        <div>
                            <label htmlFor="about-biography">Biografia</label>
                            <div className="my-2 flex flex-wrap gap-3 text-sm">
                                <button type="button" className="font-bold underline" onClick={() => format("<strong>", "</strong>", "tekst")}>Pogrubienie</button>
                                <button type="button" className="italic underline" onClick={() => format("<em>", "</em>", "tekst")}>Kursywa</button>
                                <button type="button" className="underline" onClick={() => format("<p>", "</p>", "tekst")}>Akapit</button>
                            </div>
                            <textarea id="about-biography" ref={biography} className={inputClass} required rows={8} maxLength={20000}
                                      value={content.biographyHtml} onChange={event => update("biographyHtml", event.target.value)} />
                        </div>
                        <label className="block">Cytat
                            <textarea className={inputClass} rows={3} maxLength={2000}
                                      value={content.quote} onChange={event => update("quote", event.target.value)} />
                        </label>
                        <label className="block">Kwalifikacje (po jednej w wierszu)
                            <textarea className={inputClass} rows={3} value={content.qualifications.join("\n")}
                                      onChange={event => update("qualifications", event.target.value.split("\n"))} />
                        </label>
                        <fieldset className="space-y-3">
                            <legend>Członkostwo w organizacjach</legend>
                            {content.memberships.map((membership, index) => (
                                <div key={index} className="space-y-2 rounded-lg border border-sage/30 p-3">
                                    <label className="block">Nazwa organizacji
                                        <input className={inputClass} required maxLength={200} value={membership.name}
                                               onChange={event => update("memberships", content.memberships.map(
                                                   (item, i) => i === index ? { ...item, name: event.target.value } : item,
                                               ))} />
                                    </label>
                                    <label className="block">Opis członkostwa
                                        <textarea className={inputClass} maxLength={1000} value={membership.description}
                                                  onChange={event => update("memberships", content.memberships.map(
                                                      (item, i) => i === index ? { ...item, description: event.target.value } : item,
                                                  ))} />
                                    </label>
                                    <button type="button" className="text-sm underline" onClick={() => update("memberships", content.memberships.filter((_, i) => i !== index))}>Usuń organizację</button>
                                </div>
                            ))}
                            <button type="button" className="text-sm underline disabled:opacity-50" disabled={content.memberships.length >= 30}
                                    onClick={() => update("memberships", [...content.memberships, { name: "", description: "" }])}>Dodaj organizację</button>
                        </fieldset>
                        <div className="space-y-2">
                            <label className="block">Zdjęcie
                                <input type="file" accept="image/*,.heic,.heif" className={inputClass} onChange={event => {
                                    const selected = event.target.files?.[0];
                                    if (selected) chooseFile(selected);
                                    event.target.value = "";
                                }} />
                            </label>
                            {file && <p className="break-all text-sm">{file.name}</p>}
                            <div className="flex flex-wrap gap-3 text-sm">
                                <button type="button" className="underline" onClick={() => {
                                    chooseFile(null);
                                    update("imageUrl", "/hero-photo.jpg");
                                    update("imageAlt", "Paulina Kawka-Mirek");
                                }}>Użyj zdjęcia gabinetu</button>
                                {(content.imageUrl || file) && <button type="button" className="underline" onClick={() => {
                                    chooseFile(null);
                                    update("imageUrl", null);
                                }}>Usuń zdjęcie</button>}
                            </div>
                            <label className="block">Tekst alternatywny zdjęcia
                                <input className={inputClass} maxLength={250} value={content.imageAlt}
                                       onChange={event => update("imageAlt", event.target.value)} />
                            </label>
                        </div>
                        <label className="block">Układ
                            <select className={inputClass} value={content.layout}
                                    onChange={event => update("layout", event.target.value as AboutContent["layout"])}>
                                {Object.entries(layouts).map(([key, title]) => <option value={key} key={key}>{title}</option>)}
                            </select>
                        </label>
                        <fieldset className="space-y-1">
                            <legend>Widoczność</legend>
                            {(Object.keys(visibility) as (keyof typeof visibility)[]).map(key => (
                                <label key={key} className="flex items-center gap-2">
                                    <input type="checkbox" checked={content[key]} onChange={event => update(key, event.target.checked)} />
                                    {visibility[key]}
                                </label>
                            ))}
                        </fieldset>
                        {error && <p role="alert" className="text-sm text-red-700 dark:text-red-300">{error}</p>}
                        <button className="rounded-xl bg-graphite px-4 py-3 text-sm font-medium text-white disabled:opacity-60 dark:bg-zinc-100 dark:text-graphite">
                            {saving ? "Zapisywanie…" : id ? "Zapisz zmiany" : "Zapisz szkic"}
                        </button>
                    </fieldset>
                </form>
                <aside id="about-preview" aria-label="Podgląd na żywo" className="min-w-0 overflow-hidden rounded-2xl border border-sage/30 xl:sticky xl:top-0 xl:max-h-[calc(100dvh-8rem)] xl:overflow-y-auto">
                    <p className="bg-beige-light px-4 py-2 text-sm font-medium dark:bg-zinc-800">Podgląd na żywo</p>
                    <AboutTemplateSection content={{ ...content, imageUrl: previewUrl ?? content.imageUrl,
                        qualifications: content.qualifications.filter(label => label.trim()) }} />
                </aside>
            </div>
        </div>
    );
}
