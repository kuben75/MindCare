import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import CreatorMenu from "@/app/admin/dashboard/CreatorMenu";
import { MENU_ITEMS } from "@/constants/adminLayout";

const root = "/admin/dashboard/landing";
const item = MENU_ITEMS.find(entry => entry.href === root)!;

function showMenu(pathname: string) {
    const onNavigate = vi.fn();
    render(<CreatorMenu label={item.name} icon={item.icon} links={item.children!}
                        pathname={pathname} onNavigate={onNavigate} />);
    return onNavigate;
}

describe("Creator navigation", () => {
    it("toggles without navigating and closes the mobile sidebar on link selection", () => {
        const close = showMenu("/admin/dashboard");
        const button = screen.getByRole("button", { name: "Kreator sekcji" });
        expect(screen.queryAllByRole("link")).toHaveLength(0);
        fireEvent.click(button);
        expect(button.getAttribute("aria-expanded")).toBe("true");
        const links = screen.getAllByRole("link");
        expect(links.map(link => link.getAttribute("href"))).toEqual([root, root + "/about", root + "/support-areas"]);
        expect(close).not.toHaveBeenCalled();
        links[1].addEventListener("click", event => event.preventDefault());
        fireEvent.click(links[1]);
        expect(close).toHaveBeenCalledOnce();
        fireEvent.click(button);
        expect(button.getAttribute("aria-expanded")).toBe("false");
    });

    it.each([
        ["", ""], ["/new", ""], ["/edit/123", ""],
        ["/about", "/about"], ["/support-areas", "/support-areas"],
    ])("expands and highlights only the matching creator for %s", (path, target) => {
        showMenu(root + path);
        expect(screen.getByRole("link", { current: "page" }).getAttribute("href")).toBe(root + target);
    });
});
