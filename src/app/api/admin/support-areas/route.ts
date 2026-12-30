import prisma from "@/infrastructure/prisma";
import { readTemplate, withAdmin } from "@/lib/admin-template-route";
import { supportTemplateSchema } from "@/schemas/support-areas";
import { includeCards, orderedCards } from "./cards";

export function GET() {
    return withAdmin(async () => {
        const templates = await prisma.supportTemplate.findMany({
            orderBy: { createdAt: "desc" },
            include: includeCards,
        });
        return Response.json(templates);
    });
}

export function POST(request: Request) {
    return withAdmin(async () => {
        const result = await readTemplate(request, supportTemplateSchema);
        if (!result.success) return Response.json({ error: result.error.issues[0].message }, { status: 400 });

        const { items, ...content } = result.data;
        const template = await prisma.supportTemplate.create({
            data: { ...content, items: { create: orderedCards(items) } },
            include: includeCards,
        });
        return Response.json(template, { status: 201 });
    });
}
