import { z } from "zod";
import { isAllowedUrl } from "@/lib/sanitize-blog";

const safeLink = z
    .string()
    .trim()
    .max(500, "Link jest za długi")
    .refine(
        (val) => val.startsWith("#") || isAllowedUrl(val, true),
        "Link musi być ścieżką względną (/...), kotwicą (#...) lub adresem http(s)"
    );

const safeHeroImageUrl = z
    .string()
    .trim()
    .min(1, "Nieprawidłowy adres URL obrazu")
    .max(1000, "Adres URL obrazu jest za długi")
    .refine((value) => {
        if (/[\\\s]/.test(value)) return false;
        if (value.startsWith("/")) return !value.startsWith("//");
        try {
            const url = new URL(value);
            return (
                url.protocol === "https:" &&
                !url.username &&
                !url.password &&
                url.hostname.endsWith(".public.blob.vercel-storage.com")
            );
        } catch {
            return false;
        }
    }, "Wybierz zdjęcie z aplikacji lub prześlij je do Vercel Blob.");

export const heroTemplateSchema = z.object({
    title: z.string().trim().min(1, "Tytuł jest wymagany").max(300, "Tytuł jest za długi"),
    subtitle: z.string().trim().max(1000, "Podtytuł jest za długi"),
    imageUrl: safeHeroImageUrl.nullable().optional(),
    layout: z.enum(["TEXT_LEFT", "TEXT_RIGHT"]).optional(),
    imageStyle: z.enum(["HORIZONTAL", "VERTICAL", "SQUARE"]).optional(),
    showPrimaryButton: z.boolean().optional(),
    primaryButtonText: z.string().trim().max(100, "Tekst przycisku jest za długi").optional(),
    // Empty is fine when the button is hidden (older templates may have no link saved).
    primaryButtonLink: z.union([z.literal(""), safeLink]).optional(),
    showZnanyLekarz: z.boolean().optional(),
}).refine(
    (data) => !(data.showPrimaryButton !== false && data.primaryButtonLink === ""),
    { message: "Podaj link przycisku albo ukryj przycisk", path: ["primaryButtonLink"] }
).refine(
    (data) => !(data.showPrimaryButton !== false && data.primaryButtonText === ""),
    { message: "Podaj etykietę przycisku albo ukryj przycisk", path: ["primaryButtonText"] }
);

export type HeroTemplateInput = z.infer<typeof heroTemplateSchema>;
