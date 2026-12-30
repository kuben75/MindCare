import prisma from "@/infrastructure/prisma";
import { requireAdminPage } from "@/lib/requireAdmin";
import { CreatorList } from "../CreatorList";
import { defaultSupportContent } from "@/lib/default-section-content";

export default async function Page() {
    await requireAdminPage();
    const templates = await prisma.supportTemplate.findMany({
        select: { id: true, title: true, isActive: true },
        orderBy: { createdAt: "desc" },
    });

    return <CreatorList templates={templates} section="support-areas" defaultTitle={defaultSupportContent.title} />;
}
