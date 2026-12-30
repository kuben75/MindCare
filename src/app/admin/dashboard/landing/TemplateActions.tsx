"use client";

import { useContext, useState, useTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ConfirmContext } from "@/context/ConfirmContext";
import { changeTemplate } from "./template-requests";
import { creatorSections, type CreatorSection } from "./creator-sections";

export type TemplateSummary = { id: string; title: string; isActive: boolean; imageUrl?: string; details?: string };

export default function TemplateActions({ templates, section }: {
    templates: TemplateSummary[];
    section: CreatorSection;
}) {
    const router = useRouter();
    const confirm = useContext(ConfirmContext);
    const [pending, startTransition] = useTransition();
    const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null);

    function change(template: TemplateSummary, action: "activate" | "delete") {
        startTransition(async () => {
            const activate = action === "activate";
            const prompt = activate
                ? `Opublikować szablon „${template.title}” na stronie głównej?`
                : `Usunąć szablon „${template.title}”?`;
            if (!await confirm?.(prompt, { confirmLabel: activate ? "Opublikuj" : "Usuń", type: activate ? "primary" : "danger" })) return;

            setMessage(null);
            try {
                await changeTemplate(section, template.id, action);
                setMessage({ text: activate ? "Szablon został opublikowany." : "Szablon został usunięty.", error: false });
                router.refresh();
            } catch (error) {
                setMessage({ text: error instanceof Error ? error.message : "Operacja się nie powiodła.", error: true });
            }
        });
    }

    return (
        <div aria-busy={pending} className="space-y-3">
            {message && <p role={message.error ? "alert" : "status"} className={message.error ? "text-red-700 dark:text-red-300" : ""}>{message.text}</p>}
            <ul className="space-y-3">
                {templates.map(template => (
                    <li key={template.id} className="flex flex-wrap items-center gap-3 rounded-xl bg-white p-4 shadow-sm dark:bg-zinc-800">
                        {template.imageUrl && (
                            <Image src={template.imageUrl} alt="" width={80} height={64}
                                   className="h-16 w-20 shrink-0 rounded-lg object-cover" />
                        )}
                        <div className="min-w-0 flex-1 break-words">
                            <h2 className="font-medium">{template.title}</h2>
                            <p className="text-sm text-graphite/70 dark:text-zinc-300">{template.isActive ? "Opublikowany" : "Nieopublikowany"}</p>
                            {template.details && <p className="text-xs text-graphite/70 dark:text-zinc-300">{template.details}</p>}
                        </div>
                        <div className="flex flex-wrap items-center gap-4 text-sm">
                            <Link className="underline underline-offset-4" href={`${creatorSections[section].path}/edit/${template.id}`}>Edytuj</Link>
                            {!template.isActive && (
                                <>
                                    <button type="button" className="underline underline-offset-4 disabled:opacity-50" disabled={pending}
                                            onClick={() => change(template, "activate")}>Opublikuj</button>
                                    <button type="button" className="text-red-700 underline underline-offset-4 disabled:opacity-50 dark:text-red-300"
                                            disabled={pending} onClick={() => change(template, "delete")}>Usuń</button>
                                </>
                            )}
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );
}
