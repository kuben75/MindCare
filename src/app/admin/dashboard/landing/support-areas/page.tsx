import Link from "next/link";

export default function Page() {
    return (
        <section className="mx-auto max-w-2xl rounded-2xl bg-white p-6 shadow-sm dark:bg-zinc-800 sm:p-10">
            <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-sage dark:text-emerald-400">W przygotowaniu</p>
            <h1 className="font-serif text-3xl text-graphite dark:text-zinc-100">Kreator obszarów wsparcia</h1>
            <p className="my-5 text-graphite/80 dark:text-zinc-300">
                Pracujemy nad edytorem tej sekcji. Do tego czasu na stronie pozostanie obecna treść.
            </p>
            <Link href="/admin/dashboard/landing" className="font-medium underline underline-offset-4 dark:text-zinc-100">
                Przejdź do kreatora Hero
            </Link>
        </section>
    );
}
