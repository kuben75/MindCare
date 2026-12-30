import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import SupportForm from "@/app/admin/dashboard/landing/support-areas/SupportForm";
import TemplateActions from "@/app/admin/dashboard/landing/TemplateActions";
import { SupportTemplateSection } from "@/components/sections/SupportTemplateSection";
import { ConfirmContext } from "@/context/ConfirmContext";
import { SettingsProvider } from "@/context/SettingsContext";
import { supportTemplateSchema } from "@/schemas/support-areas";

const router = vi.hoisted(() => ({ push: vi.fn(), refresh: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => router }));

const fetchRequest = vi.fn();
const support = supportTemplateSchema.parse({
    title: "Wsparcie", description: "Przykładowy opis", showReviews: false,
    items: [{ title: "Trauma", description: "Pomoc po trudnych doświadczeniach" }],
});

beforeEach(() => {
    vi.clearAllMocks();
    fetchRequest.mockReset().mockResolvedValue(new Response(null, { status: 201 }));
    vi.stubGlobal("fetch", fetchRequest);
});

afterEach(() => vi.unstubAllGlobals());

it("updates the preview and saves reordered, hidden and removed cards correctly", async () => {
    render(<SupportForm />);
    const preview = within(screen.getByRole("complementary", { name: "Podgląd na żywo" }));
    fireEvent.change(screen.getByLabelText("Nagłówek sekcji"), { target: { value: "Pomoc" } });
    fireEvent.change(screen.getByLabelText("Opis sekcji"), { target: { value: "Opis sekcji" } });
    fireEvent.click(screen.getByLabelText("Pokaż blok opinii ZnanyLekarz"));

    for (const [index, title] of ["Trauma", "Relacje", "Karta usunięta", "Karta ukryta"].entries()) {
        fireEvent.click(screen.getByRole("button", { name: "Dodaj kartę" }));
        const editor = within(screen.getByRole("group", { name: `Karta ${index + 1}` }));
        fireEvent.change(editor.getByLabelText("Tytuł karty"), { target: { value: title } });
        fireEvent.change(editor.getByLabelText("Opis karty"), { target: { value: `Opis ${title}` } });
    }

    fireEvent.click(within(screen.getByRole("group", { name: "Karta 2" })).getByText("Przesuń w górę"));
    const first = within(screen.getByRole("group", { name: "Karta 1" }));
    fireEvent.click(first.getByText("Ikona: Bez ikony"));
    fireEvent.click(first.getByRole("button", { name: "Serce" }));
    fireEvent.click(within(screen.getByRole("group", { name: "Karta 3" })).getByText("Usuń kartę"));
    fireEvent.click(within(screen.getByRole("group", { name: "Karta 3" })).getByLabelText("Pokaż kartę"));
    expect(preview.getAllByRole("heading", { level: 3 }).map(heading => heading.textContent)).toEqual(["Relacje", "Trauma"]);
    expect(preview.getByRole("heading", { name: "Pomoc" })).toBeTruthy();
    expect(preview.getByText("Opis sekcji")).toBeTruthy();
    expect(preview.queryByRole("link", { name: /ZnanyLekarz/ })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Rozwijane karty" }));
    expect(preview.getByText("Relacje").closest("details")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Zapisz szkic" }));
    await waitFor(() => expect(router.push).toHaveBeenCalledWith("/admin/dashboard/landing/support-areas"));
    const [url, options] = fetchRequest.mock.calls[0];
    expect(url).toBe("/api/admin/support-areas");
    expect(options.method).toBe("POST");
    expect(JSON.parse(options.body)).toEqual({
        title: "Pomoc", description: "Opis sekcji", layout: "ACCORDION", showReviews: false,
        items: [
            { title: "Relacje", description: "Opis Relacje", icon: "HEART", isVisible: true },
            { title: "Trauma", description: "Opis Trauma", icon: "NONE", isVisible: true },
            { title: "Karta ukryta", description: "Opis Karta ukryta", icon: "NONE", isVisible: false },
        ],
    });
});

it("uses PUT for an existing template and keeps input after a save error", async () => {
    fetchRequest.mockResolvedValue(Response.json({ error: "Sesja wygasła" }, { status: 401 }));
    render(<SupportForm initial={support} id="template" isActive />);
    expect(screen.getByText(/Zapis zmian zaktualizuje/)).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Nagłówek sekcji"), { target: { value: "Nowy nagłówek" } });
    fireEvent.click(screen.getByRole("button", { name: "Zapisz zmiany" }));
    expect((await screen.findByRole("alert")).textContent).toBe("Sesja wygasła");
    expect(fetchRequest).toHaveBeenCalledWith("/api/admin/support-areas/template", expect.objectContaining({ method: "PUT" }));
    expect(within(screen.getByRole("complementary")).getByRole("heading", { name: "Nowy nagłówek" })).toBeTruthy();
    expect(router.push).not.toHaveBeenCalled();
});

it("uses the ZnanyLekarz URL from clinic settings", () => {
    const url = "https://www.znanylekarz.pl/profil-gabinetu";
    render(
        <SettingsProvider initialSettings={{
            id: "global", clinicName: "Gabinet", znanyLekarzUrl: url, email: "", phone: "",
            address: "", bankAccount: null, nipNumber: null, instagramUrl: null, facebookUrl: null,
            linkedinUrl: null, updatedAt: new Date(),
        }}>
            <SupportTemplateSection content={{ ...support, showReviews: true }} />
        </SettingsProvider>,
    );
    expect(screen.getByRole("link", { name: /ZnanyLekarz/ }).getAttribute("href")).toBe(url);
});

it.each([
    ["Opublikuj", "PATCH", "/activate"],
    ["Usuń", "DELETE", ""],
])("confirms the %s action and calls the support endpoint", async (label, method, suffix) => {
    const confirm = vi.fn().mockResolvedValue(true);
    render(
        <ConfirmContext.Provider value={confirm}>
            <TemplateActions section="support-areas" templates={[{ id: "template", title: "Wsparcie", isActive: false }]} />
        </ConfirmContext.Provider>,
    );
    fireEvent.click(screen.getByRole("button", { name: label }));
    await waitFor(() => expect(router.refresh).toHaveBeenCalled());
    expect(confirm).toHaveBeenCalledOnce();
    expect(fetchRequest).toHaveBeenCalledWith(`/api/admin/support-areas/template${suffix}`, { method });
});
