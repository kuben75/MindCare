import type { Prisma } from "@prisma/client";
import type { z } from "zod";
import type { supportItemSchema } from "@/schemas/support-areas";

export const includeCards = {
    items: { orderBy: { position: "asc" }, omit: { templateId: true } },
} satisfies Prisma.SupportTemplateInclude;

export function orderedCards(items: z.output<typeof supportItemSchema>[]) {
    return items.map((item, position) => ({ ...item, position }));
}
