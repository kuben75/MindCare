import { Prisma } from "@prisma/client";
import { requireAdmin } from "@/lib/requireAdmin";
import { aboutTemplateSchema } from "@/schemas/about";

export type TemplateContext = { params: Promise<{ id: string }> };

export async function readTemplate(request: Request) {
    const body = await request.json().catch(() => null);
    return aboutTemplateSchema.safeParse(body);
}

export async function withAdmin(action: () => Promise<Response>) {
    if (!await requireAdmin()) {
        return Response.json({ error: "Brak autoryzacji" }, { status: 401 });
    }
    try {
        return await action();
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError) {
            if (error.code === "P2025") {
                return Response.json({ error: "Nie znaleziono szablonu." }, { status: 404 });
            }
            if (error.code === "P2002" || error.code === "P2034") {
                return Response.json({ error: "Stan szablonów uległ zmianie. Spróbuj ponownie." }, { status: 409 });
            }
        }
        return Response.json({ error: "Nie udało się wykonać operacji na szablonach." }, { status: 500 });
    }
}
