import sanitizeHtml from "sanitize-html";
import { z } from "zod";

const requiredText = (limit: number, label = "To pole") =>
    z.string()
        .trim()
        .min(1, `${label} jest wymagane.`)
        .max(limit, `${label} może mieć maksymalnie ${limit} znaków.`);

const imageUrl = requiredText(1000, "Adres URL zdjęcia").refine(value => {
    if (/[\\\s]/.test(value)) return false;
    if (value.startsWith("/")) return !value.startsWith("//");
    try {
        const url = new URL(value);
        return url.protocol === "https:" && !url.username && !url.password
            && url.hostname.endsWith(".public.blob.vercel-storage.com");
    } catch {
        return false;
    }
}, "Wybierz zdjęcie z aplikacji lub prześlij je do Vercel Blob.");

export function sanitizeAboutBiography(html: string) {
    return sanitizeHtml(html, {
        allowedTags: ["p", "br", "strong", "b", "em", "i", "u", "ul", "ol", "li"],
        allowedAttributes: {},
        transformTags: { div: "p" },
    });
}

const biography = z.string()
    .trim()
    .max(20000, "Biografia może mieć maksymalnie 20000 znaków.")
    .transform(sanitizeAboutBiography)
    .refine(html => sanitizeHtml(html, { allowedTags: [] }).replace(/&nbsp;/g, " ").trim().length > 0,
        "Biografia nie może być pusta.");

export const aboutTemplateSchema = z.strictObject({
    title: requiredText(300, "Nagłówek"),
    highlightedTitle: z.string().trim().max(300, "Wyróżniona część nagłówka może mieć maksymalnie 300 znaków.").default(""),
    biographyHtml: biography,
    quote: z.string().trim().max(2000, "Cytat może mieć maksymalnie 2000 znaków.").default(""),
    qualifications: z.array(requiredText(200, "Kwalifikacja")).max(30, "Możesz dodać maksymalnie 30 kwalifikacji.").default([]),
    memberships: z.array(z.strictObject({
        name: requiredText(200, "Nazwa organizacji"),
        description: z.string().trim().max(1000, "Opis członkostwa może mieć maksymalnie 1000 znaków.").default(""),
    })).max(30, "Możesz dodać maksymalnie 30 organizacji.").default([]),
    imageUrl: imageUrl.nullable().default(null),
    imageAlt: z.string().trim().max(250, "Tekst alternatywny może mieć maksymalnie 250 znaków.").default(""),
    layout: z.enum(["TEXT_LEFT", "TEXT_RIGHT", "CENTERED", "MINIMAL"]).default("TEXT_LEFT"),
    showImage: z.boolean().default(true),
    showQuote: z.boolean().default(true),
    showQualifications: z.boolean().default(true),
    showMemberships: z.boolean().default(true),
});

export type AboutTemplateInput = z.input<typeof aboutTemplateSchema>;
export type AboutContent = z.output<typeof aboutTemplateSchema>;
export type AboutTemplate = AboutContent & {
    id: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
};
