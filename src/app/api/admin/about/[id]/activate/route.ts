import prisma from "@/infrastructure/prisma";
import { withAdmin, type TemplateContext } from "@/lib/admin-template-route";

export function PATCH(_: Request, { params }: TemplateContext) {
    return withAdmin(async () => {
        const { id } = await params;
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
