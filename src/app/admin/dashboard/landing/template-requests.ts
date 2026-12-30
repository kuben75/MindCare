import type { CreatorSection } from "./creator-sections";

async function send(path: string, init: RequestInit) {
    const response = await fetch(path, init);
    if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new Error(body?.error || body?.message || "Nie udało się zapisać zmiany. Spróbuj ponownie.");
    }
}

export function changeTemplate(section: CreatorSection, id: string, action: "activate" | "delete") {
    const path = `/api/admin/${section}/${encodeURIComponent(id)}`;
    return action === "activate" ? send(`${path}/activate`, { method: "PATCH" }) : send(path, { method: "DELETE" });
}

export function saveTemplate(section: CreatorSection, content: object, id?: string) {
    const api = `/api/admin/${section}`;
    return send(id ? `${api}/${encodeURIComponent(id)}` : api, {
        method: id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(content),
    });
}
