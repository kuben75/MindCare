import { notFound } from "next/navigation";
import prisma from "@/infrastructure/prisma";
import { aboutContentFromRecord } from "@/lib/about-content";
import { requireAdminPage } from "@/lib/requireAdmin";
import AboutForm from "../../AboutForm";
import { DEFAULT_SECTION_TEMPLATE_ID, defaultAboutContent } from "@/lib/default-section-content";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
    await requireAdminPage();
    const { id } = await params;
    const template = await prisma.aboutTemplate.findUnique({ where: { id } });
    const main = id === DEFAULT_SECTION_TEMPLATE_ID;
    if (!template && !main) notFound();

    const content = template ? aboutContentFromRecord(template) : defaultAboutContent;
    if (!content) throw new Error("Nieprawidłowa treść szablonu „O mnie”.");

    const isActive = main ? !await prisma.aboutTemplate.count({ where: { isActive: true } }) : template?.isActive;
    return <AboutForm id={id} initial={content} isActive={isActive} />;
}
