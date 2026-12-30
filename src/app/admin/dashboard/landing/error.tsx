"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
    return (
        <div role="alert" className="mx-auto max-w-4xl space-y-4 rounded-xl bg-white p-5 dark:bg-zinc-800">
            <p>Nie udało się otworzyć kreatora.</p>
            <button type="button" className="font-medium underline underline-offset-4" onClick={reset}>Spróbuj ponownie</button>
        </div>
    );
}
