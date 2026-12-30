import Link from "next/link";
import type { ReactNode } from "react";
import { creatorSections, type CreatorSection } from "./creator-sections";

export const editorFormClass = "min-w-0 rounded-2xl border border-beige-dark/40 bg-white p-4 text-graphite shadow-sm dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 sm:p-6";
export const editorInputClass = "mt-1.5 block w-full rounded-xl border border-sage/60 bg-white px-3 py-2.5 text-graphite focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage dark:border-zinc-500 dark:bg-zinc-900 dark:text-zinc-100";

export function CreatorEditor({ section, title, notice, form, preview }: {
    section: CreatorSection;
    title: string;
    notice?: string;
    form: ReactNode;
    preview: ReactNode;
}) {
    const previewId = `${section}-preview`;
    return (
        <div className="mx-auto max-w-[90rem] space-y-5 text-graphite dark:text-zinc-100">
            <Link href={creatorSections[section].path} className="text-sm underline underline-offset-4">Wróć do szablonów</Link>
            <h1 className="font-serif text-3xl">{title}</h1>
            {notice && <p className="text-sm">{notice}</p>}
            <a href={`#${previewId}`} className="inline-block text-sm underline underline-offset-4 xl:hidden">Przejdź do podglądu</a>
            <div className="grid items-start gap-6 xl:grid-cols-[minmax(22rem,29rem)_minmax(0,1fr)]">
                {form}
                <aside id={previewId} aria-labelledby={`${previewId}-heading`}
                       className="min-w-0 overflow-hidden rounded-2xl border border-sage/30 xl:sticky xl:top-0 xl:max-h-[calc(100dvh-8rem)] xl:overflow-y-auto">
                    <h2 id={`${previewId}-heading`} className="bg-white px-4 py-2 text-sm font-medium dark:bg-zinc-800">Podgląd na żywo</h2>
                    {preview}
                </aside>
            </div>
        </div>
    );
}

export function CreatorSaveButton({ saving, disabled, children }: { saving: boolean; disabled?: boolean; children: ReactNode }) {
    return (
        <button type="submit" disabled={saving || disabled}
                className="rounded-xl bg-graphite px-4 py-3 text-sm font-medium text-white disabled:opacity-60 dark:bg-zinc-100 dark:text-graphite">
            {saving ? "Zapisywanie…" : children}
        </button>
    );
}
