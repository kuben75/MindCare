"use client";

import { HeroPreview } from "@/components/layout/HeroPreview";
import type { THeroLayout, THeroProps, TImageStyle } from "@/types/hero";
import { useHeroForm } from "@/hooks/useHeroForm";
import { CreatorEditor, CreatorSaveButton, editorFormClass, editorInputClass } from "@/app/admin/dashboard/landing/CreatorEditor";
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
                    <fieldset disabled={isLoading} className="min-w-0 space-y-5">
                        <label className="block">Hasło główne
                            <textarea ref={titleField} className={editorInputClass} rows={4} required maxLength={300} value={title}
                                      aria-describedby="hero-title-format" onChange={event => setTitle(event.target.value)} />
                        </label>
                        <div className="space-y-2 rounded-xl bg-beige-light/65 p-3 text-sm text-graphite dark:bg-zinc-900 dark:text-zinc-200">
                            <p id="hero-title-format">
                                Naciśnij <kbd className="font-semibold">Enter</kbd>, aby zacząć nowy wiersz.
                                Tekst między gwiazdkami zmieni kolor, np. <code>*zrozumienia*</code> → <strong className="text-emerald-800 dark:text-emerald-300">zrozumienia</strong>.
                            </p>
                            <button type="button" onClick={highlightSelection} className="font-semibold underline underline-offset-4">Wyróżnij zaznaczony tekst</button>
                        </div>
                        <label className="block">Opis szczegółowy
                            <textarea className={editorInputClass} rows={3} maxLength={1000} value={subtitle}
                                      onChange={event => setSubtitle(event.target.value)} />
                        </label>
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
                        <label className="block">Zdjęcie wizerunkowe
                            <input type="file" accept="image/*,.heic,.heif" className={editorInputClass}
                                   onChange={handleImageChange} disabled={isPreparingImage} />
                        </label>
                        {isPreparingImage && <p role="status" className="text-sm">Przygotowywanie zdjęcia…</p>}
                        <label className="flex items-center gap-2">
                            <input type="checkbox" checked={showPrimaryButton}
                                   onChange={event => setShowPrimaryButton(event.target.checked)} />
                            Pokaż przycisk główny
                        </label>
                        {showPrimaryButton && (
                            <div className="space-y-3">
                                <label className="block">Etykieta przycisku
                                    <input className={editorInputClass} required value={primaryButtonText} maxLength={100}
                                           onChange={event => setPrimaryButtonText(event.target.value)} />
                                </label>
                                <label className="block">Adres przycisku
                                    <input className={editorInputClass} value={primaryButtonLink} maxLength={500}
                                           onChange={event => setPrimaryButtonLink(event.target.value)} />
                                </label>
                            </div>
                        )}
                        <label className="flex items-center gap-2">
                            <input type="checkbox" checked={showZnanyLekarz}
                                   onChange={event => setShowZnanyLekarz(event.target.checked)} />
                            Pokaż odznakę ZnanyLekarz
                        </label>
                        {error && <p role="alert" className="text-sm text-red-700 dark:text-red-300">{error}</p>}
                        <CreatorSaveButton saving={isLoading} disabled={isPreparingImage}>
                            {isEditMode ? "Zapisz zmiany" : "Zapisz szablon"}
                        </CreatorSaveButton>
                    </fieldset>
                </form>
            }
        />
    );
}
