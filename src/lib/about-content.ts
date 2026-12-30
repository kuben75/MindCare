import type { AboutTemplate } from "@prisma/client";
import { aboutTemplateSchema, type AboutContent } from "@/schemas/about";

export function aboutContentFromRecord(record: AboutTemplate): AboutContent | null {
    const result = aboutTemplateSchema.strip().safeParse(record);
    return result.success ? result.data : null;
}
