"use client";

import { HeroPreview } from "@/components/layout/HeroPreview";
import type { THeroLayout, THeroProps, TImageStyle } from "@/types/hero";
import { useHeroForm } from "@/hooks/useHeroForm";
import {
    CreatorEditor,
    CreatorSaveButton,
    editorFormClass,
    editorInputClass,
    editorLabelClass,
    editorSectionTitleClass,
} from "@/app/admin/dashboard/landing/CreatorEditor";
import { VisualChoices } from "@/app/admin/dashboard/landing/VisualChoices";
import { useRef } from "react";

export default function HeroForm({
    initialData,
    isActive,
    hasTemplates = false,
}: {
    initialData?: THeroProps;
    isActive?: boolean;
    hasTemplates?: boolean;
}) {
    const titleField = useRef<HTMLTextAreaElement>(null);
    const {
        title, setTitle, subtitle, setSubtitle, layout, setLayout, imageStyle, setImageStyle,
        handleImageChange, isPreparingImage, previewUrl, showPrimaryButton, setShowPrimaryButton,
        primaryButtonText, setPrimaryButtonText, primaryButtonLink, setPrimaryButtonLink,
        showZnanyLekarz, setShowZnanyLekarz, isLoading, handleSubmit, error, isEditMode,
    } = useHeroForm({ initialData });

    const notice = isActive ? "Zapis zmian zaktualizuje opublikowaną sekcję na stronie głównej."
        : !isEditMode && !hasTemplates ? "Pierwszy zapisany szablon sekcji powitalnej zostanie opublikowany automatycznie." : undefined;

    function highlightSelection() {
        const field = titleField.current;
        if (!field) return;
        const { selectionStart, selectionEnd } = field;
        const text = field.value.slice(selectionStart, selectionEnd) || "wyróżniony tekst";
        if (field.value.length - (selectionEnd - selectionStart) + text.length + 2 > 300) return;
        field.setRangeText(`*${text}*`, selectionStart, selectionEnd, "select");
        setTitle(field.value);
        field.focus();
        field.setSelectionRange(selectionStart + 1, selectionStart + 1 + text.length);
    }

    return (
        <CreatorEditor
            section="hero"
            title={isEditMode ? "Edytuj sekcję powitalną" : "Nowy szablon sekcji powitalnej"}
            notice={notice}
            preview={
                <HeroPreview title={title} subtitle={subtitle} imageUrl={previewUrl} layout={layout}
                             imageStyle={imageStyle} showPrimaryButton={showPrimaryButton}
                             primaryButtonText={primaryButtonText} primaryButtonLink={primaryButtonLink}
                             showZnanyLekarz={showZnanyLekarz} isPreview />
            }
            form={
                <form onSubmit={handleSubmit} className={editorFormClass}>
                    <fieldset disabled={isLoading} className="min-w-0 space-y-6">
                        <div className="space-y-4">
                            <p className={editorSectionTitleClass}>Treść główna</p>
                            <label className={editorLabelClass}>Hasło główne
                                <textarea ref={titleField} className={editorInputClass} rows={4} required maxLength={300} value={title}
                                          aria-describedby="hero-title-format" onChange={event => setTitle(event.target.value)} />
                            </label>
                            <div className="space-y-2 rounded-xl border border-beige-dark/40 bg-beige-light/50 p-3.5 text-xs leading-relaxed text-graphite/80 dark:border-zinc-700 dark:bg-zinc-900/70 dark:text-zinc-300">
                                <p id="hero-title-format">
                                    Naciśnij <kbd className="rounded border border-beige-dark/70 bg-white px-1.5 py-0.5 font-semibold dark:border-zinc-600 dark:bg-zinc-800">Enter</kbd>, aby zacząć nowy wiersz.
                                    Tekst między gwiazdkami zmieni kolor, np. <code>*zrozumienia*</code> → <strong className="font-medium text-sage">zrozumienia</strong>.
                                </p>
                                <button
                                    type="button"
                                    onClick={highlightSelection}
                                    className="inline-flex items-center rounded-lg border border-sage/50 bg-white px-2.5 py-1 text-xs font-medium text-graphite transition-colors hover:border-sage hover:text-sage dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
                                >
                                    Wyróżnij zaznaczony tekst
                                </button>
                            </div>
                            <label className={editorLabelClass}>Opis szczegółowy
                                <textarea className={editorInputClass} rows={3} maxLength={1000} value={subtitle}
                                          onChange={event => setSubtitle(event.target.value)} />
                            </label>
                        </div>

                        <hr className="border-beige-dark/30 dark:border-zinc-700" />

                        <div className="space-y-4">
                            <p className={editorSectionTitleClass}>Układ i zdjęcie</p>
                            <VisualChoices<THeroLayout> label="Położenie zdjęcia" value={layout} onChange={setLayout}
                                options={[
                                    { value: "TEXT_LEFT", label: "Po prawej", diagram: "text-left" },
                                    { value: "TEXT_RIGHT", label: "Po lewej", diagram: "text-right" },
                                ]} />
                            <VisualChoices<TImageStyle> label="Kształt zdjęcia" value={imageStyle} onChange={setImageStyle}
                                options={[
                                    { value: "HORIZONTAL", label: "Poziomy", diagram: "wide" },
                                    { value: "SQUARE", label: "Kwadratowy", diagram: "square" },
                                    { value: "VERTICAL", label: "Pionowy", diagram: "portrait" },
                                ]} />
                            <label className={editorLabelClass}>Zdjęcie wizerunkowe
                                <input type="file" accept="image/*,.heic,.heif" className={editorInputClass}
                                       onChange={handleImageChange} disabled={isPreparingImage} />
                            </label>
                            {isPreparingImage && <p role="status" className="text-sm text-graphite/75 dark:text-zinc-300">Przygotowywanie zdjęcia…</p>}
                        </div>

                        <hr className="border-beige-dark/30 dark:border-zinc-700" />

                        <div className="space-y-3">
                            <p className={editorSectionTitleClass}>Przyciski i odznaki</p>
                            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-beige-dark/40 bg-beige-light/30 px-3.5 py-2.5 text-sm font-medium transition-colors hover:border-sage/50 dark:border-zinc-700 dark:bg-zinc-900/50">
                                <input type="checkbox" className="size-4 rounded accent-sage" checked={showPrimaryButton}
                                       onChange={event => setShowPrimaryButton(event.target.checked)} />
                                Pokaż przycisk główny
                            </label>
                            {showPrimaryButton && (
                                <div className="space-y-3 rounded-xl border border-beige-dark/40 bg-beige-light/20 p-3.5 dark:border-zinc-700 dark:bg-zinc-900/40">
                                    <label className={editorLabelClass}>Etykieta przycisku
                                        <input className={editorInputClass} required value={primaryButtonText} maxLength={100}
                                               onChange={event => setPrimaryButtonText(event.target.value)} />
                                    </label>
                                    <label className={editorLabelClass}>Adres przycisku
                                        <input className={editorInputClass} value={primaryButtonLink} maxLength={500}
                                               onChange={event => setPrimaryButtonLink(event.target.value)} />
                                    </label>
                                </div>
                            )}
                            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-beige-dark/40 bg-beige-light/30 px-3.5 py-2.5 text-sm font-medium transition-colors hover:border-sage/50 dark:border-zinc-700 dark:bg-zinc-900/50">
                                <input type="checkbox" className="size-4 rounded accent-sage" checked={showZnanyLekarz}
                                       onChange={event => setShowZnanyLekarz(event.target.checked)} />
                                Pokaż odznakę ZnanyLekarz
                            </label>
                        </div>

                        {error && (
                            <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
                                {error}
                            </p>
                        )}
                        <div className="border-t border-beige-dark/30 pt-4 dark:border-zinc-700">
                            <CreatorSaveButton saving={isLoading} disabled={isPreparingImage}>
                                {isEditMode ? "Zapisz zmiany" : "Zapisz szablon"}
                            </CreatorSaveButton>
                        </div>
                    </fieldset>
                </form>
            }
        />
    );
}
