import prisma from "@/infrastructure/prisma";
import { withAdmin, type TemplateContext } from "@/lib/admin-template-route";
import { DEFAULT_SECTION_TEMPLATE_ID } from "@/lib/default-section-content";

export function PATCH(_: Request, { params }: TemplateContext) {
    return withAdmin(async () => {
        const { id } = await params;
        if (id === DEFAULT_SECTION_TEMPLATE_ID) {
            await prisma.aboutTemplate.updateMany({ where: { isActive: true }, data: { isActive: false } });
            return Response.json({ id, isActive: true });
        }
        const [, template] = await prisma.$transaction([
            prisma.aboutTemplate.updateMany({
                where: { isActive: true, id: { not: id } },
                data: { isActive: false },
            }),
            prisma.aboutTemplate.update({ where: { id }, data: { isActive: true } }),
        ]);
        return Response.json(template);
    });
}
