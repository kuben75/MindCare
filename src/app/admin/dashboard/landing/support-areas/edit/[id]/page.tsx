import { notFound } from "next/navigation";
import prisma from "@/infrastructure/prisma";
import { requireAdminPage } from "@/lib/requireAdmin";
import { supportContentFromRecord } from "@/lib/support-content";
import SupportForm from "../../SupportForm";
import { DEFAULT_SECTION_TEMPLATE_ID, defaultSupportContent } from "@/lib/default-section-content";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
    await requireAdminPage();
    const { id } = await params;
    const template = await prisma.supportTemplate.findUnique({
        where: { id },
        include: { items: { orderBy: { position: "asc" } } },
    });
    const main = id === DEFAULT_SECTION_TEMPLATE_ID;
    if (!template && !main) notFound();

    const initial = template ? supportContentFromRecord(template) : defaultSupportContent;
    const isActive = main ? !await prisma.supportTemplate.count({ where: { isActive: true } }) : template?.isActive;
    return <SupportForm id={id} initial={initial} isActive={isActive} />;
}
