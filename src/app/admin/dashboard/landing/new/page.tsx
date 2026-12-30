import HeroForm from "@/components/layout/HeroForm";
import prisma from "@/infrastructure/prisma";
import { requireAdminPage } from "@/lib/requireAdmin";

export default async function NewLandingTemplatePage() {
    await requireAdminPage();
    const hasTemplates = (await prisma.heroTemplate.count()) > 0;

    return <HeroForm hasTemplates={hasTemplates} />;
}