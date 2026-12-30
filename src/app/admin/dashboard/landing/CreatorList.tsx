import Link from "next/link";
import TemplateActions, { type TemplateSummary } from "./TemplateActions";
import { creatorSections, type CreatorSection } from "./creator-sections";
import { DEFAULT_SECTION_TEMPLATE_ID } from "@/lib/default-section-content";

export function CreatorList({ section, templates, defaultTitle }: {
    section: CreatorSection;
    templates: TemplateSummary[];
    defaultTitle?: string;
}) {
    const { path, title, name } = creatorSections[section];
    const custom = defaultTitle ? templates.filter(template => template.id !== DEFAULT_SECTION_TEMPLATE_ID) : templates;
    const main = defaultTitle && {
        id: DEFAULT_SECTION_TEMPLATE_ID,
        title: templates.find(template => template.id === DEFAULT_SECTION_TEMPLATE_ID)?.title ?? defaultTitle,
        isActive: !custom.some(template => template.isActive),
        isDefault: true,
    };
    return (
        <div className="mx-auto max-w-5xl space-y-6 text-graphite dark:text-zinc-100">
            <header className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="font-serif text-3xl text-graphite dark:text-zinc-100">{title}</h1>
                <Link href={`${path}/new`}
                      className="rounded-xl bg-graphite px-4 py-3 text-sm font-medium text-white dark:bg-zinc-100 dark:text-graphite">
                    Nowy szablon
                </Link>
            </header>
            {!main && templates.every(template => !template.isActive) && (
                <p className="text-sm text-graphite/80 dark:text-zinc-300">Strona główna wyświetla domyślną wersję sekcji {name}.</p>
            )}
            {(main || custom.length > 0) && <TemplateActions templates={main ? [main, ...custom] : custom} section={section} />}
        </div>
    );
}
