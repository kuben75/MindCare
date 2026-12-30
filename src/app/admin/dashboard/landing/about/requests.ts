import type { AboutContent } from "@/schemas/about";

const api = "/api/admin/about";

async function send(path: string, init: RequestInit) {
    const response = await fetch(path, init);
    if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new Error(body?.error || "Nie udało się zapisać zmiany. Spróbuj ponownie.");
    }
}

export function changeAboutTemplate(id: string, action: "activate" | "delete") {
    const path = `${api}/${encodeURIComponent(id)}`;
    return action === "activate" ? send(`${path}/activate`, { method: "PATCH" }) : send(path, { method: "DELETE" });
}

export function saveAboutTemplate(content: AboutContent, id?: string) {
    return send(id ? `${api}/${encodeURIComponent(id)}` : api, {
        method: id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(content),
    });
}
