import sanitizeHtml from "sanitize-html";
import { z } from "zod";

const requiredText = (limit: number) => z.string().trim().min(1).max(limit);
const imageUrl = requiredText(1000).refine(value => {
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

const biography = requiredText(20000)
    .transform(sanitizeAboutBiography)
    .refine(html => sanitizeHtml(html, { allowedTags: [] }).replace(/&nbsp;/g, " ").trim().length > 0,
        "Biografia nie może być pusta.");

export const aboutTemplateSchema = z.strictObject({
    title: requiredText(300),
    highlightedTitle: z.string().trim().max(300).default(""),
    biographyHtml: biography,
    quote: z.string().trim().max(2000).default(""),
    qualifications: z.array(requiredText(200)).max(30).default([]),
    memberships: z.array(z.strictObject({
        name: requiredText(200),
        description: z.string().trim().max(1000).default(""),
    })).max(30).default([]),
    imageUrl: imageUrl.nullable().default(null),
    imageAlt: z.string().trim().max(250).default(""),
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
