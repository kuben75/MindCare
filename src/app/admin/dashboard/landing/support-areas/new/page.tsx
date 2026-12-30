import SupportForm from "../SupportForm";
import prisma from "@/infrastructure/prisma";
import { requireAdminPage } from "@/lib/requireAdmin";
import { supportContentFromRecord } from "@/lib/support-content";
import { DEFAULT_SECTION_TEMPLATE_ID, defaultSupportContent } from "@/lib/default-section-content";

export default async function Page({ searchParams }: { searchParams: Promise<{ from?: string }> }) {
    await requireAdminPage();
    if ((await searchParams).from !== "main") return <SupportForm />;
    const main = await prisma.supportTemplate.findUnique({
        where: { id: DEFAULT_SECTION_TEMPLATE_ID },
        include: { items: { orderBy: { position: "asc" } } },
    });
    return <SupportForm initial={main ? supportContentFromRecord(main) : defaultSupportContent} />;
}
