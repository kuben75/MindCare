import prisma from "@/infrastructure/prisma";
import { readTemplate, withAdmin, type TemplateContext } from "@/lib/admin-template-route";
import { supportTemplateSchema } from "@/schemas/support-areas";
import { DEFAULT_SECTION_TEMPLATE_ID } from "@/lib/default-section-content";
import { includeCards, orderedCards } from "../cards";

export function GET(_: Request, { params }: TemplateContext) {
    return withAdmin(async () => {
        const { id } = await params;
        const template = await prisma.supportTemplate.findUniqueOrThrow({ where: { id }, include: includeCards });
        return Response.json(template);
    });
}

export function PUT(request: Request, { params }: TemplateContext) {
    return withAdmin(async () => {
        const { id } = await params;
        const result = await readTemplate(request, supportTemplateSchema);
        if (!result.success) return Response.json({ error: result.error.issues[0].message }, { status: 400 });

        const { items, ...content } = result.data;
        const template = await prisma.$transaction(async tx => {
            // Update the parent first so concurrent edits of this template serialize on its row.
            if (id === DEFAULT_SECTION_TEMPLATE_ID) {
                await tx.supportTemplate.upsert({ where: { id }, create: { id, ...content }, update: content });
            } else {
                await tx.supportTemplate.update({ where: { id }, data: content });
            }
            await tx.supportItem.deleteMany({ where: { templateId: id } });
            if (items.length) {
                await tx.supportItem.createMany({
                    data: orderedCards(items).map(card => ({ ...card, templateId: id })),
                });
            }
            return tx.supportTemplate.findUniqueOrThrow({ where: { id }, include: includeCards });
        });
        return Response.json(template);
    });
}

export function DELETE(_: Request, { params }: TemplateContext) {
    return withAdmin(async () => {
        const { id } = await params;
        if (id === DEFAULT_SECTION_TEMPLATE_ID) {
            return Response.json({ error: "Szablon główny można edytować. Jego usuwanie jest wyłączone." }, { status: 409 });
        }
        const { count } = await prisma.supportTemplate.deleteMany({ where: { id, isActive: false } });
        if (!count) {
            await prisma.supportTemplate.findUniqueOrThrow({ where: { id }, select: { id: true } });
            return Response.json({ error: "Nie możesz usunąć aktywnego szablonu." }, { status: 409 });
        }
        return Response.json({ success: true });
    });
}
