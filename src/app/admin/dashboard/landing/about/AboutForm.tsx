"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AboutTemplateSection } from "@/components/sections/AboutTemplateSection";
import { uploadImage } from "@/lib/image-upload";
import { aboutTemplateSchema, type AboutContent } from "@/schemas/about";
import { saveTemplate } from "../template-requests";
import { CreatorEditor, CreatorSaveButton, editorFormClass, editorInputClass as inputClass } from "../CreatorEditor";
import { VisualChoices } from "../VisualChoices";
import { BiographyField } from "./BiographyField";

const emptyContent = aboutTemplateSchema.partial({ title: true, biographyHtml: true }).parse({});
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
        <CreatorEditor
            section="about"
            title={id ? "Edytuj szablon „O mnie”" : "Nowy szablon „O mnie”"}
            notice={isActive ? "Zapis zmian zaktualizuje opublikowaną sekcję na stronie głównej." : undefined}
            preview={<AboutTemplateSection content={{ ...content, imageUrl: previewUrl ?? content.imageUrl,
                qualifications: content.qualifications.filter(label => label.trim()) }} />}
            form={
                <form onSubmit={submit} className={editorFormClass}>
                    <fieldset disabled={saving} className="min-w-0 space-y-5">
                        <label className="block">Nagłówek
                            <input className={inputClass} required maxLength={300} value={content.title}
                                   onChange={event => update("title", event.target.value)} />
                        </label>
                        <label className="block">Wyróżniona część nagłówka
                            <input className={inputClass} maxLength={300} value={content.highlightedTitle}
                                   onChange={event => update("highlightedTitle", event.target.value)} />
                        </label>
                        <BiographyField initialHtml={initial?.biographyHtml ?? ""} disabled={saving}
                                        onChange={value => update("biographyHtml", value)} />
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
                        <VisualChoices<AboutContent["layout"]> label="Układ sekcji" value={content.layout}
                            onChange={value => update("layout", value)} options={[
                                { value: "TEXT_LEFT", label: "Zdjęcie po prawej", diagram: "text-left" },
                                { value: "TEXT_RIGHT", label: "Zdjęcie po lewej", diagram: "text-right" },
                                { value: "CENTERED", label: "Zdjęcie nad tekstem", diagram: "centered" },
                                { value: "MINIMAL", label: "Sam tekst", diagram: "text-only" },
                            ]} />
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
                        <CreatorSaveButton saving={saving}>{id ? "Zapisz zmiany" : "Zapisz szkic"}</CreatorSaveButton>
                    </fieldset>
                </form>
            }
        />
    );
}
