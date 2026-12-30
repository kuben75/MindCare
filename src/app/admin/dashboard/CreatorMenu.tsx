import { useState, type ReactNode } from "react";
import Link from "next/link";

type Props = {
    label: string;
    icon: ReactNode;
    links: { name: string; href: string }[];
    pathname: string;
    onNavigate: () => void;
};

export default function CreatorMenu({ label, icon, links, pathname, onNavigate }: Props) {
    // Hero uses the parent URL, so prefer the most specific matching route.
    const active = links
        .filter(({ href }) => pathname === href || pathname.startsWith(href + "/"))
        .sort((a, b) => b.href.length - a.href.length)[0];
    const [expanded, setExpanded] = useState(Boolean(active));

    return (
        <div>
            <button
                type="button"
                aria-expanded={expanded}
                aria-controls="section-creators"
                onClick={() => setExpanded(open => !open)}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sage
                    ${active ? "bg-sage/10 text-graphite dark:text-emerald-300" : "text-graphite/70 hover:bg-sage/10 dark:text-zinc-200"}`}
            >
                {icon}
                {label}
                <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor"
                     className={`ml-auto size-4 transition-transform ${expanded ? "rotate-180" : ""}`}>
                    <path d="m5 8 5 5 5-5" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            </button>
            <ul id="section-creators" hidden={!expanded} className="ml-6 mt-1 space-y-1 border-l border-sage/30 pl-2">
                {links.map(link => (
                    <li key={link.href}>
                        <Link
                            href={link.href}
                            aria-current={active === link ? "page" : undefined}
                            onClick={onNavigate}
                            className={`block rounded-xl px-3 py-3 text-sm font-medium focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sage
                                ${active === link ? "bg-sage/25 text-graphite dark:bg-sage/30 dark:text-white" : "text-graphite/80 hover:bg-sage/10 dark:text-zinc-300 dark:hover:bg-white/10"}`}
                        >
                            {link.name}
                        </Link>
                    </li>
                ))}
            </ul>
        </div>
    );
}
