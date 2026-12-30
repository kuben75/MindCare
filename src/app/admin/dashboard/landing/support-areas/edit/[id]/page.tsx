import { notFound } from "next/navigation";
import prisma from "@/infrastructure/prisma";
import { requireAdminPage } from "@/lib/requireAdmin";
import { supportContentFromRecord } from "@/lib/support-content";
import SupportForm from "../../SupportForm";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
    await requireAdminPage();
    const { id } = await params;
    const template = await prisma.supportTemplate.findUnique({
        where: { id },
        include: { items: { orderBy: { position: "asc" } } },
    });
    if (!template) notFound();

    return <SupportForm id={id} initial={supportContentFromRecord(template)} isActive={template.isActive} />;
}
