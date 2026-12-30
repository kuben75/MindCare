import { z } from "zod";

export const supportItemSchema = z.strictObject({
    title: z.string().trim().min(1, "Podaj tytuł karty.").max(200, "Tytuł karty może mieć maksymalnie 200 znaków."),
    description: z.string().trim().min(1, "Podaj opis karty.").max(2000, "Opis karty może mieć maksymalnie 2000 znaków."),
    icon: z.enum(["NONE", "SHIELD", "PUZZLE", "DEVICE", "HEART", "BRAIN", "PEOPLE", "MESSAGE"]).default("NONE"),
    isVisible: z.boolean().default(true),
});

export const supportTemplateSchema = z.strictObject({
    title: z.string().trim().min(1, "Podaj tytuł sekcji.").max(300, "Tytuł sekcji może mieć maksymalnie 300 znaków."),
    description: z.string().trim().max(3000, "Opis sekcji może mieć maksymalnie 3000 znaków.").default(""),
    layout: z.enum(["CLASSIC", "GRID", "LIST", "ACCORDION"]).default("CLASSIC"),
    showReviews: z.boolean().default(true),
    items: z.array(supportItemSchema).max(30, "Szablon może zawierać maksymalnie 30 kart."),
});

export type SupportTemplateInput = z.input<typeof supportTemplateSchema>;
export type SupportContent = z.output<typeof supportTemplateSchema>;
export type SupportItem = z.output<typeof supportItemSchema> & { id: string; position: number };
export type SupportTemplate = Omit<SupportContent, "items"> & {
    id: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
    items: SupportItem[];
};
