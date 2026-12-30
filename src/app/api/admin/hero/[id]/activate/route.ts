import prisma from "@/infrastructure/prisma";
import { withAdmin, type TemplateContext } from "@/lib/admin-template-route";

export function PATCH(_req: Request, { params }: TemplateContext) {
    return withAdmin(async () => {
        const { id } = await params;
        await prisma.$transaction([
            prisma.heroTemplate.updateMany({
                where: { isActive: true, id: { not: id } },
                data: { isActive: false },
            }),
            prisma.heroTemplate.update({
                where: { id },
                data: { isActive: true },
            }),
        ]);
        return Response.json({ message: "Szablon został pomyślnie aktywowany na stronie głównej." });
    });
}
