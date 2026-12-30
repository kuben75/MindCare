import prisma from "@/infrastructure/prisma";
import { readTemplate, withAdmin, type TemplateContext } from "@/lib/admin-template-route";
import { aboutTemplateSchema } from "@/schemas/about";
import { DEFAULT_SECTION_TEMPLATE_ID } from "@/lib/default-section-content";

export function GET(_: Request, { params }: TemplateContext) {
    return withAdmin(async () => {
        const { id } = await params;
        return Response.json(await prisma.aboutTemplate.findUniqueOrThrow({ where: { id } }));
    });
}

export function PUT(request: Request, { params }: TemplateContext) {
    return withAdmin(async () => {
        const { id } = await params;
        const result = await readTemplate(request, aboutTemplateSchema);
        if (!result.success) return Response.json({ error: result.error.issues[0].message }, { status: 400 });

        const template = id === DEFAULT_SECTION_TEMPLATE_ID
            ? await prisma.aboutTemplate.upsert({ where: { id }, create: { id, ...result.data }, update: result.data })
            : await prisma.aboutTemplate.update({ where: { id }, data: result.data });
        return Response.json(template);
    });
}

export function DELETE(_: Request, { params }: TemplateContext) {
    return withAdmin(async () => {
        const { id } = await params;
        if (id === DEFAULT_SECTION_TEMPLATE_ID) {
            return Response.json({ error: "Szablon główny można edytować. Jego usuwanie jest wyłączone." }, { status: 409 });
        }
        // Check the publication state in the delete itself to avoid a race with activation.
        const { count } = await prisma.aboutTemplate.deleteMany({ where: { id, isActive: false } });
        if (!count) {
            await prisma.aboutTemplate.findUniqueOrThrow({ where: { id }, select: { id: true } });
            return Response.json({ error: "Nie możesz usunąć aktywnego szablonu." }, { status: 409 });
        }
        return Response.json({ success: true });
    });
}
