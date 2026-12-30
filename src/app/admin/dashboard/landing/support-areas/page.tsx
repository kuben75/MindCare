import Link from "next/link";
import prisma from "@/infrastructure/prisma";
import { requireAdminPage } from "@/lib/requireAdmin";
import TemplateActions from "../TemplateActions";

export default async function Page() {
    await requireAdminPage();
    const templates = await prisma.supportTemplate.findMany({
        select: { id: true, title: true, isActive: true },
        orderBy: { createdAt: "desc" },
    });

    return (
        <div className="mx-auto max-w-4xl space-y-6">
            <header className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="font-serif text-3xl text-graphite dark:text-zinc-100">Kreator obszarów wsparcia</h1>
                <Link href="/admin/dashboard/landing/support-areas/new"
                      className="rounded-xl bg-graphite px-4 py-3 text-sm font-medium text-white dark:bg-zinc-100 dark:text-graphite">
                    Nowy szablon
                </Link>
            </header>
            {templates.every(template => !template.isActive) && (
                <p className="text-sm text-graphite/80 dark:text-zinc-300">Strona główna wyświetla domyślną sekcję obszarów wsparcia.</p>
            )}
            {templates.length > 0 && <TemplateActions templates={templates} section="support-areas" />}
        </div>
    );
}
