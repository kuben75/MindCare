import prisma from "@/infrastructure/prisma";
import { readTemplate, withAdmin } from "@/lib/admin-template-route";
import { aboutTemplateSchema } from "@/schemas/about";

export function GET() {
    return withAdmin(async () => {
        const templates = await prisma.aboutTemplate.findMany({ orderBy: { createdAt: "desc" } });
        return Response.json(templates);
    });
}

export function POST(request: Request) {
    return withAdmin(async () => {
        const result = await readTemplate(request, aboutTemplateSchema);
        if (!result.success) return Response.json({ error: result.error.issues[0].message }, { status: 400 });

        const template = await prisma.aboutTemplate.create({ data: result.data });
        return Response.json(template, { status: 201 });
    });
}
