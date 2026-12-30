import AboutForm from "../AboutForm";
import prisma from "@/infrastructure/prisma";
import { requireAdminPage } from "@/lib/requireAdmin";
import { aboutContentFromRecord } from "@/lib/about-content";
import { DEFAULT_SECTION_TEMPLATE_ID, defaultAboutContent } from "@/lib/default-section-content";

export default async function Page({ searchParams }: { searchParams: Promise<{ from?: string }> }) {
    await requireAdminPage();
    if ((await searchParams).from !== "main") return <AboutForm />;
    const main = await prisma.aboutTemplate.findUnique({ where: { id: DEFAULT_SECTION_TEMPLATE_ID } });
    return <AboutForm initial={(main && aboutContentFromRecord(main)) || defaultAboutContent} />;
}
