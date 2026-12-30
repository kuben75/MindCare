import { Prisma } from "@prisma/client";
import prisma from "@/infrastructure/prisma";
import { readTemplate, withAdmin } from "@/lib/admin-template-route";
import { heroTemplateSchema } from "@/schemas/hero";

export function GET() {
    return withAdmin(async () => {
        const templates = await prisma.heroTemplate.findMany({
            orderBy: { createdAt: "desc" },
        });
        return Response.json(templates);
    });
}

export function POST(req: Request) {
    return withAdmin(async () => {
        const validation = await readTemplate(req, heroTemplateSchema);
        if (!validation.success) {
            const message = validation.error.issues[0]?.message || "Nieprawidłowe dane szablonu";
            return Response.json({ error: message }, { status: 400 });
        }

        const template = await prisma.$transaction(
            async (tx) => {
                const count = await tx.heroTemplate.count();
                return tx.heroTemplate.create({
                    data: {
                        ...validation.data,
                        isActive: count === 0,
                    },
                });
            },
            { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
        );
        return Response.json(template, { status: 201 });
    });
}