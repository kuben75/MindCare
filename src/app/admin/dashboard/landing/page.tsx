import prisma from "@/infrastructure/prisma";
import { requireAdminPage } from "@/lib/requireAdmin";
import { formatAdmin } from "@/lib/time";
import { CreatorList } from "./CreatorList";

const imageShapes = { HORIZONTAL: "poziome", VERTICAL: "pionowe", SQUARE: "kwadratowe" };

export default async function Page() {
    await requireAdminPage();
    const templates = await prisma.heroTemplate.findMany({ orderBy: { createdAt: "desc" } });

    return <CreatorList section="hero" templates={templates.map(template => ({
        id: template.id,
        title: template.title.replace(/\n/g, " ").replace(/\*([\s\S]*?)\*/g, "$1"),
        imageUrl: template.imageUrl || "/photo-horizontal.jpg",
        isActive: template.isActive,
        details: `Zdjęcie: ${template.layout === "TEXT_LEFT" ? "po prawej" : "po lewej"}, ${imageShapes[template.imageStyle]} · ${formatAdmin(template.createdAt, { dateStyle: "short" })}`,
    }))} />;
}
