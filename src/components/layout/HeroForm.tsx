"use client";

import { HeroPreview } from "@/components/layout/HeroPreview";
import type { THeroLayout, THeroProps, TImageStyle } from "@/types/hero";
import { useHeroForm } from "@/hooks/useHeroForm";
import { CreatorEditor, CreatorSaveButton, editorFormClass, editorInputClass } from "@/app/admin/dashboard/landing/CreatorEditor";

export default function HeroForm({ initialData, isActive }: { initialData?: THeroProps; isActive?: boolean }) {
    const {
        title, setTitle, subtitle, setSubtitle, layout, setLayout, imageStyle, setImageStyle,
        handleImageChange, isPreparingImage, previewUrl, showPrimaryButton, setShowPrimaryButton,
        primaryButtonText, setPrimaryButtonText, primaryButtonLink, setPrimaryButtonLink,
        showZnanyLekarz, setShowZnanyLekarz, isLoading, handleSubmit, error, isEditMode,
    } = useHeroForm({ initialData });

    const notice = isActive ? "Zapis zmian zaktualizuje opublikowaną sekcję na stronie głównej."
        : !isEditMode ? "Pierwszy zapisany szablon Hero zostanie opublikowany automatycznie." : undefined;

    return (
        <CreatorEditor
            section="hero"
            title={isEditMode ? "Edytuj szablon Hero" : "Nowy szablon Hero"}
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
                            <textarea className={editorInputClass} rows={4} required maxLength={300} value={title}
                                      aria-describedby="hero-title-format" onChange={event => setTitle(event.target.value)} />
                        </label>
                        <p id="hero-title-format" className="text-sm text-graphite/80 dark:text-zinc-300">
                            Nowy wiersz zostanie zachowany. Aby wyróżnić tekst, umieść go między gwiazdkami.
                        </p>
                        <label className="block">Opis szczegółowy
                            <textarea className={editorInputClass} rows={3} required maxLength={1000} value={subtitle}
                                      onChange={event => setSubtitle(event.target.value)} />
                        </label>
                        <label className="block">Położenie zdjęcia
                            <select className={editorInputClass} value={layout}
                                    onChange={event => setLayout(event.target.value as THeroLayout)}>
                                <option value="TEXT_LEFT">Po prawej</option>
                                <option value="TEXT_RIGHT">Po lewej</option>
                            </select>
                        </label>
                        <label className="block">Kształt zdjęcia
                            <select className={editorInputClass} value={imageStyle}
                                    onChange={event => setImageStyle(event.target.value as TImageStyle)}>
                                <option value="HORIZONTAL">Poziomy</option>
                                <option value="SQUARE">Kwadratowy</option>
                                <option value="VERTICAL">Pionowy</option>
                            </select>
                        </label>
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
                                    <input className={editorInputClass} value={primaryButtonText} maxLength={100}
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
