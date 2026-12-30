import prisma from "@/infrastructure/prisma";
import { withAdmin, type TemplateContext } from "@/lib/admin-template-route";
import { includeCards } from "../../cards";
import { DEFAULT_SECTION_TEMPLATE_ID } from "@/lib/default-section-content";

export function PATCH(_: Request, { params }: TemplateContext) {
    return withAdmin(async () => {
        const { id } = await params;
        if (id === DEFAULT_SECTION_TEMPLATE_ID) {
            await prisma.supportTemplate.updateMany({ where: { isActive: true }, data: { isActive: false } });
            return Response.json({ id, isActive: true });
        }
        const [, template] = await prisma.$transaction([
            prisma.supportTemplate.updateMany({
                where: { isActive: true, id: { not: id } },
                data: { isActive: false },
            }),
            prisma.supportTemplate.update({ where: { id }, data: { isActive: true }, include: includeCards }),
        ]);
        return Response.json(template);
    });
}
