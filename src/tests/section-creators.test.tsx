import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import HeroForm from "@/components/layout/HeroForm";
import { CreatorList } from "@/app/admin/dashboard/landing/CreatorList";
import { ConfirmContext } from "@/context/ConfirmContext";

const router = vi.hoisted(() => ({ push: vi.fn(), refresh: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => router }));

const fetchRequest = vi.fn();
beforeEach(() => {
    vi.clearAllMocks();
    fetchRequest.mockReset().mockResolvedValue(new Response(null, { status: 201 }));
    vi.stubGlobal("fetch", fetchRequest);
});
afterEach(() => vi.unstubAllGlobals());

it.each(["about", "support-areas"] as const)("shows a protected editable main template for %s", section => {
    render(<CreatorList section={section} templates={[]} defaultTitle="Treść z obecnej strony" />);
    const main = within(screen.getByRole("listitem"));
    expect(main.getByText("Szablon główny")).toBeTruthy();
    expect(main.getByText("Opublikowany")).toBeTruthy();
    expect(main.getByRole("link", { name: "Edytuj" }).getAttribute("href")).toBe(`/admin/dashboard/landing/${section}/edit/default`);
    expect(main.getByRole("link", { name: "Utwórz kopię" }).getAttribute("href")).toBe(`/admin/dashboard/landing/${section}/new?from=main`);
    expect(main.queryByRole("button", { name: "Usuń" })).toBeNull();
});

it("shows Hero changes in the shared preview and saves the form to the existing create endpoint", async () => {
    render(<HeroForm />);
    const preview = within(screen.getByRole("complementary", { name: "Podgląd na żywo" }));
    expect(preview.getAllByRole("link").every(link => link.tabIndex === -1)).toBe(true);
    fireEvent.change(screen.getByLabelText("Hasło główne"), { target: { value: "Witaj" } });
    fireEvent.click(screen.getByRole("button", { name: "Po lewej" }));
    fireEvent.click(screen.getByLabelText("Pokaż przycisk główny"));
    expect(preview.getByRole("heading", { name: "Witaj" })).toBeTruthy();
    expect(preview.queryByRole("link", { name: "Poznaj moje podejście" })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Zapisz szablon" }));
    await waitFor(() => expect(router.push).toHaveBeenCalledWith("/admin/dashboard/landing"));
    const [url, options] = fetchRequest.mock.calls[0];
    expect(url).toBe("/api/admin/hero");
    expect(options.method).toBe("POST");
    expect(JSON.parse(options.body)).toMatchObject({ title: "Witaj", layout: "TEXT_RIGHT", showPrimaryButton: false });
});

it("reports a Hero edit error inline and retains the unsaved title", async () => {
    fetchRequest.mockResolvedValue(Response.json({ message: "Nie zapisano wersji." }, { status: 500 }));
    render(<HeroForm isActive initialData={{
        id: "hero-1", title: "Witaj", subtitle: "Opis", imageUrl: "/photo-horizontal.jpg",
        layout: "TEXT_LEFT", imageStyle: "HORIZONTAL",
    }} />);
    fireEvent.change(screen.getByLabelText("Hasło główne"), { target: { value: "Nowy tytuł" } });
    fireEvent.click(screen.getByRole("button", { name: "Zapisz zmiany" }));
    expect((await screen.findByRole("alert")).textContent).toBe("Nie zapisano wersji.");
    expect(fetchRequest).toHaveBeenCalledWith("/api/admin/hero/hero-1", expect.objectContaining({ method: "PUT" }));
    expect(screen.getByRole("heading", { name: "Nowy tytuł" })).toBeTruthy();
    expect(router.push).not.toHaveBeenCalled();
});

it.each([
    ["hero", "/admin/dashboard/landing"],
    ["about", "/admin/dashboard/landing/about"],
    ["support-areas", "/admin/dashboard/landing/support-areas"],
] as const)("uses the shared list and confirms publication for %s", async (section, path) => {
    const confirm = vi.fn().mockResolvedValueOnce(false).mockResolvedValueOnce(true);
    render(
        <ConfirmContext.Provider value={confirm}>
            <CreatorList section={section} templates={[
                { id: "active", title: "Aktywny", isActive: true },
                { id: "draft", title: "Szkic", isActive: false },
            ]} />
        </ConfirmContext.Provider>,
    );
    expect(screen.getByRole("link", { name: "Nowy szablon" }).getAttribute("href")).toBe(path + "/new");
    const rows = screen.getAllByRole("listitem");
    expect(within(rows[0]).queryByRole("button", { name: "Usuń" })).toBeNull();
    expect(within(rows[1]).getByRole("link", { name: "Edytuj" }).getAttribute("href")).toBe(path + "/edit/draft");

    const publish = within(rows[1]).getByRole("button", { name: "Opublikuj" });
    fireEvent.click(publish);
    await waitFor(() => expect(publish.hasAttribute("disabled")).toBe(false));
    expect(fetchRequest).not.toHaveBeenCalled();
    fireEvent.click(publish);
    expect((await screen.findByRole("status")).textContent).toBe("Szablon został opublikowany.");
    expect(fetchRequest).toHaveBeenCalledWith(`/api/admin/${section}/draft/activate`, { method: "PATCH" });
});
