import Link from "next/link";
import TemplateActions, { type TemplateSummary } from "./TemplateActions";
import { creatorSections, type CreatorSection } from "./creator-sections";

export function CreatorList({ section, templates }: { section: CreatorSection; templates: TemplateSummary[] }) {
    const { path, title, name } = creatorSections[section];
    return (
        <div className="mx-auto max-w-4xl space-y-6">
            <header className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="font-serif text-3xl text-graphite dark:text-zinc-100">{title}</h1>
                <Link href={`${path}/new`}
                      className="rounded-xl bg-graphite px-4 py-3 text-sm font-medium text-white dark:bg-zinc-100 dark:text-graphite">
                    Nowy szablon
                </Link>
            </header>
            {templates.every(template => !template.isActive) && (
                <p className="text-sm text-graphite/80 dark:text-zinc-300">Strona główna wyświetla domyślną wersję sekcji {name}.</p>
            )}
            {templates.length > 0 && <TemplateActions templates={templates} section={section} />}
        </div>
    );
}
