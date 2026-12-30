import Link from "next/link";
import type { ReactNode } from "react";
import { creatorSections, type CreatorSection } from "./creator-sections";

export const editorFormClass =
    "min-w-0 rounded-2xl border border-beige-dark/40 bg-white p-5 text-graphite shadow-sm dark:border-zinc-700/80 dark:bg-zinc-800/95 dark:text-zinc-100 sm:p-6";
export const editorInputClass =
    "mt-1.5 block w-full rounded-xl border border-beige-dark/70 bg-beige-light/25 px-3.5 py-2.5 text-sm text-graphite transition-colors placeholder:text-graphite/40 focus:border-sage focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sage dark:border-zinc-600 dark:bg-zinc-900/90 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-sage dark:focus:bg-zinc-900";
export const editorLabelClass = "block text-sm font-medium text-graphite dark:text-zinc-200";
export const editorSectionTitleClass =
    "text-xs font-semibold uppercase tracking-wider text-sage dark:text-emerald-300/90";

export function CreatorEditor({ section, title, notice, form, preview }: {
    section: CreatorSection;
    title: string;
    notice?: string;
    form: ReactNode;
    preview: ReactNode;
}) {
    const previewId = `${section}-preview`;
    return (
        <div className="mx-auto max-w-[92rem] space-y-6 text-graphite dark:text-zinc-100">
            <header className="space-y-3">
                <Link
                    href={creatorSections[section].path}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-graphite/70 transition-colors hover:text-sage dark:text-zinc-400 dark:hover:text-emerald-300"
                >
                    <svg aria-hidden="true" className="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.75}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                    </svg>
                    Wróć do szablonów
                </Link>
                <div className="flex flex-wrap items-end justify-between gap-3">
                    <h1 className="font-serif text-3xl tracking-tight">{title}</h1>
                    <a
                        href={`#${previewId}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-sage/40 px-3 py-1.5 text-sm font-medium text-graphite hover:bg-sage/10 dark:text-zinc-200 xl:hidden"
                    >
                        Przejdź do podglądu
                    </a>
                </div>
                {notice && (
                    <div className="flex items-start gap-2.5 rounded-xl border border-sage/35 bg-sage/10 px-4 py-3 text-sm text-graphite dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-100">
                        <svg aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-sage dark:text-emerald-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.75}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <p>{notice}</p>
                    </div>
                )}
            </header>

            <div className="grid items-start gap-6 xl:grid-cols-[minmax(24rem,31rem)_minmax(0,1fr)]">
                {form}
                <aside
                    id={previewId}
                    aria-labelledby={`${previewId}-heading`}
                    className="min-w-0 overflow-hidden rounded-2xl border border-beige-dark/50 bg-beige-light shadow-sm dark:border-zinc-700 xl:sticky xl:top-0 xl:max-h-[calc(100dvh-7rem)] xl:overflow-y-auto"
                >
                    <div className="sticky top-0 z-30 flex items-center justify-between border-b border-beige-dark/30 bg-white/95 px-4 py-2.5 backdrop-blur-sm dark:border-zinc-700 dark:bg-zinc-800/95">
                        <div className="flex items-center gap-2">
                            <span aria-hidden="true" className="size-2 rounded-full bg-sage" />
                            <h2 id={`${previewId}-heading`} className="text-xs font-semibold uppercase tracking-wider text-graphite/75 dark:text-zinc-200">
                                Podgląd na żywo
                            </h2>
                        </div>
                        <span className="text-[11px] text-graphite/50 dark:text-zinc-400">Widok pacjenta</span>
                    </div>
                    <div className="bg-beige-light">{preview}</div>
                </aside>
            </div>
        </div>
    );
}

export function CreatorSaveButton({ saving, disabled, children }: { saving: boolean; disabled?: boolean; children: ReactNode }) {
    return (
        <button
            type="submit"
            disabled={saving || disabled}
            className="inline-flex w-full items-center justify-center rounded-xl bg-sage px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#7d8a7a] active:scale-[0.99] disabled:opacity-60 sm:w-auto"
        >
            {saving ? "Zapisywanie…" : children}
        </button>
    );
}
