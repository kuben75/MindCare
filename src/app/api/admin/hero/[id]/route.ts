import prisma from "@/infrastructure/prisma";
import { readTemplate, withAdmin, type TemplateContext } from "@/lib/admin-template-route";
import { heroTemplateSchema } from "@/schemas/hero";

export function PUT(req: Request, { params }: TemplateContext) {
    return withAdmin(async () => {
        const { id } = await params;
        const validation = await readTemplate(req, heroTemplateSchema);
        if (!validation.success) {
            const message = validation.error.issues[0]?.message || "Nieprawidłowe dane szablonu";
            return Response.json({ error: message }, { status: 400 });
        }
        const updatedTemplate = await prisma.heroTemplate.update({
            where: { id },
            data: validation.data,
        });
        return Response.json(updatedTemplate);
    });
}

export function DELETE(_req: Request, { params }: TemplateContext) {
    return withAdmin(async () => {
        const { id } = await params;
        const { count } = await prisma.heroTemplate.deleteMany({ where: { id, isActive: false } });
        if (!count) {
            await prisma.heroTemplate.findUniqueOrThrow({ where: { id }, select: { id: true } });
            return Response.json({ error: "Nie możesz usunąć aktywnego szablonu." }, { status: 409 });
        }
        return Response.json({ success: true });
    });
}