"use client";

import { useEffect, useRef } from "react";
import { sanitizeAboutBiography } from "@/schemas/about";
import { editorInputClass } from "../CreatorEditor";

export function BiographyField({ initialHtml, disabled, onChange }: {
    initialHtml: string;
    disabled: boolean;
    onChange: (html: string) => void;
}) {
    const field = useRef<HTMLDivElement>(null);
    const selection = useRef<Range | null>(null);

    useEffect(() => {
        if (field.current) field.current.innerHTML = sanitizeAboutBiography(initialHtml);
    }, [initialHtml]);

    function edit(command: string, value?: string) {
        const editor = field.current;
        if (!editor || disabled) return;
        editor.focus();
        const activeSelection = window.getSelection();
        if (selection.current && editor.contains(selection.current.commonAncestorContainer)) {
            activeSelection?.removeAllRanges();
            activeSelection?.addRange(selection.current);
        }
        document.execCommand(command, false, value);
        selection.current = null;
        onChange(editor.innerHTML);
    }

    return (
        <div>
            <p id="about-biography-label" className="font-medium">Biografia</p>
            <div className="my-2 flex flex-wrap gap-2">
                {[{ command: "bold", label: "Pogrubienie" }, { command: "italic", label: "Kursywa" },
                  { command: "insertUnorderedList", label: "Lista punktowana" }].map(({ command, label }) => (
                    <button key={command} type="button"
                            className="rounded-lg border border-beige-dark px-3 py-1.5 text-sm font-medium hover:border-sage dark:border-zinc-500 dark:bg-zinc-900"
                            onMouseDown={event => event.preventDefault()} onClick={() => edit(command)}>{label}</button>
                ))}
            </div>
            <div ref={field} role="textbox" aria-multiline="true" aria-labelledby="about-biography-label"
                 aria-describedby="about-biography-help" aria-disabled={disabled}
                 contentEditable={!disabled} suppressContentEditableWarning
                 className={`${editorInputClass} prose prose-stone min-h-40 max-w-none text-inherit dark:prose-invert`}
                 onFocus={() => document.execCommand("defaultParagraphSeparator", false, "p")}
                 onBlur={() => {
                     const current = window.getSelection();
                     const range = current?.rangeCount ? current.getRangeAt(0) : null;
                     selection.current = range && field.current?.contains(range.commonAncestorContainer) ? range.cloneRange() : null;
                 }}
                 onInput={event => onChange(event.currentTarget.innerHTML)}
                 onPaste={event => {
                     event.preventDefault();
                     document.execCommand("insertText", false, event.clipboardData.getData("text/plain"));
                     onChange(event.currentTarget.innerHTML);
                 }} />
            <p id="about-biography-help" className="mt-2 text-sm text-graphite/80 dark:text-zinc-300">
                Enter zaczyna nowy akapit. Zaznacz fragment, aby go pogrubić lub zapisać kursywą.
            </p>
        </div>
    );
}
