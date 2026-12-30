"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AboutTemplateSection } from "@/components/sections/AboutTemplateSection";
import { ImageUploadError, prepareImageForUpload, uploadImage } from "@/lib/image-upload";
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

type Membership = AboutContent["memberships"][number];
type EditorMembership = { key: number; value: Membership };

export default function AboutForm({ initial, id, isActive }: {
    initial?: AboutContent;
    id?: string;
    isActive?: boolean;
}) {
    const [content, setContent] = useState<Omit<AboutContent, "memberships">>(() => {
        const base = initial ?? { ...emptyContent, title: "", biographyHtml: "" };
        return {
            title: base.title,
            highlightedTitle: base.highlightedTitle,
            biographyHtml: base.biographyHtml,
            quote: base.quote,
            qualifications: base.qualifications,
            imageUrl: base.imageUrl,
            imageAlt: base.imageAlt,
            layout: base.layout,
            showImage: base.showImage,
            showQuote: base.showQuote,
            showQualifications: base.showQualifications,
            showMemberships: base.showMemberships,
        };
    });
    const [memberships, setMemberships] = useState<EditorMembership[]>(() =>
        (initial?.memberships ?? []).map((value, key) => ({ key, value })),
    );
    const nextMembershipKey = useRef(memberships.length);
    const [file, setFile] = useState<File | null>(null);
    const [isPreparingImage, setIsPreparingImage] = useState(false);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const router = useRouter();

    const fullContent: AboutContent = {
        ...content,
        memberships: memberships.map(item => item.value),
    };

    useEffect(() => () => {
        if (previewUrl) URL.revokeObjectURL(previewUrl);
    }, [previewUrl]);

    function update<K extends keyof typeof content>(key: K, value: (typeof content)[K]) {
        setContent(current => ({ ...current, [key]: value }));
    }

    function clearFile() {
        setFile(null);
        setPreviewUrl(null);
    }

    async function handleFileSelect(selected: File) {
        if (isPreparingImage || saving) return;
        setIsPreparingImage(true);
        setError("");
        try {
            const prepared = await prepareImageForUpload(selected);
            setFile(prepared);
            setPreviewUrl(URL.createObjectURL(prepared));
        } catch (err) {
            setError(err instanceof ImageUploadError ? err.message : "Nie udało się przygotować zdjęcia. Wybierz inny plik.");
        } finally {
            setIsPreparingImage(false);
        }
    }

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (saving || isPreparingImage) return;
        setError("");
        const result = aboutTemplateSchema.safeParse({
            ...fullContent,
            qualifications: fullContent.qualifications.map(label => label.trim()).filter(Boolean),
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
                clearFile();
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
            preview={<AboutTemplateSection content={{ ...fullContent, imageUrl: previewUrl ?? fullContent.imageUrl,
                qualifications: fullContent.qualifications.filter(label => label.trim()) }} />}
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
                                      aria-describedby="about-qualifications-help"
                                      onChange={event => update("qualifications", event.target.value.split("\n"))} />
                        </label>
                        <p id="about-qualifications-help" className="-mt-3 text-xs text-graphite/75">
                            Maksymalnie 30 kwalifikacji, po maksymalnie 200 znaków każda.
                        </p>
                        <fieldset className="space-y-3">
                            <legend>Członkostwo w organizacjach</legend>
                            {memberships.map(({ key, value }) => (
                                <div key={key} className="space-y-2 rounded-lg border border-sage/30 p-3">
                                    <label className="block">Nazwa organizacji
                                        <input className={inputClass} required maxLength={200} value={value.name}
                                               onChange={event => setMemberships(current => current.map(
                                                   item => item.key === key ? { ...item, value: { ...item.value, name: event.target.value } } : item,
                                               ))} />
                                    </label>
                                    <label className="block">Opis członkostwa
                                        <textarea className={inputClass} maxLength={1000} value={value.description}
                                                  onChange={event => setMemberships(current => current.map(
                                                      item => item.key === key ? { ...item, value: { ...item.value, description: event.target.value } } : item,
                                                  ))} />
                                    </label>
                                    <button type="button" className="text-sm underline"
                                            onClick={() => setMemberships(current => current.filter(item => item.key !== key))}>Usuń organizację</button>
                                </div>
                            ))}
                            <button type="button" className="text-sm underline disabled:opacity-50" disabled={memberships.length >= 30}
                                    onClick={() => {
                                        const key = nextMembershipKey.current++;
                                        setMemberships(current => [...current, { key, value: { name: "", description: "" } }]);
                                    }}>Dodaj organizację</button>
                        </fieldset>
                        <div className="space-y-2">
                            <label className="block">Zdjęcie
                                <input type="file" accept="image/*,.heic,.heif" className={inputClass}
                                       disabled={isPreparingImage}
                                       onChange={event => {
                                           const selected = event.target.files?.[0];
                                           event.target.value = "";
                                           if (selected) void handleFileSelect(selected);
                                       }} />
                            </label>
                            {isPreparingImage && <p role="status" className="text-sm">Przygotowywanie zdjęcia…</p>}
                            {file && <p className="break-all text-sm">{file.name}</p>}
                            <div className="flex flex-wrap gap-3 text-sm">
                                <button type="button" className="underline" onClick={() => {
                                    clearFile();
                                    update("imageUrl", "/hero-photo.jpg");
                                    update("imageAlt", "Paulina Kawka-Mirek");
                                }}>Użyj zdjęcia gabinetu</button>
                                {(content.imageUrl || file) && <button type="button" className="underline" onClick={() => {
                                    clearFile();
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
                        <CreatorSaveButton saving={saving} disabled={isPreparingImage}>{id ? "Zapisz zmiany" : "Zapisz szkic"}</CreatorSaveButton>
                    </fieldset>
                </form>
            }
        />
    );
}
