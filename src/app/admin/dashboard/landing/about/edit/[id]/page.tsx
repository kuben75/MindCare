import { notFound } from "next/navigation";
import prisma from "@/infrastructure/prisma";
import { aboutContentFromRecord } from "@/lib/about-content";
import { requireAdminPage } from "@/lib/requireAdmin";
import AboutForm from "../../AboutForm";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
    await requireAdminPage();
    const { id } = await params;
    const template = await prisma.aboutTemplate.findUnique({ where: { id } });
    if (!template) notFound();

    const content = aboutContentFromRecord(template);
    if (!content) throw new Error("Nieprawidłowa treść szablonu „O mnie”.");

    return <AboutForm id={id} initial={content} isActive={template.isActive} />;
}
