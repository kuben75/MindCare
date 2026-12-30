import prisma from "@/infrastructure/prisma";
import { withAdmin, type TemplateContext } from "@/lib/admin-template-route";
import { includeCards } from "../../cards";

export function PATCH(_: Request, { params }: TemplateContext) {
    return withAdmin(async () => {
        const { id } = await params;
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
