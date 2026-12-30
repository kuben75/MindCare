import { render, screen } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import Home from "@/app/page";
import { aboutTemplateSchema } from "@/schemas/about";

const findActiveAbout = vi.hoisted(() => vi.fn());
const findActiveSupport = vi.hoisted(() => vi.fn());
vi.mock("@/infrastructure/prisma", () => ({
    default: {
        heroTemplate: { findFirst: vi.fn().mockResolvedValue(null) },
        aboutTemplate: { findFirst: findActiveAbout },
        supportTemplate: { findFirst: findActiveSupport },
    },
}));

vi.mock("@/components/sections/Hero", () => ({ Hero: () => null }));
vi.mock("@/components/sections/Pricing", () => ({ Pricing: () => null }));
vi.mock("@/components/sections/Calendar", () => ({ Calendar: () => null }));
vi.mock("@/components/sections/Contact", () => ({ Contact: () => null }));
vi.mock("@/components/layout/HeroPreview", () => ({ HeroPreview: () => null }));

beforeEach(() => {
    findActiveAbout.mockReset().mockResolvedValue(null);
    findActiveSupport.mockReset().mockResolvedValue(null);
});

it("shows the existing section when there is no active template", async () => {
    findActiveAbout.mockResolvedValue(null);
    const { container } = render(await Home());
    expect(container.querySelector("#o-mnie")?.textContent).toContain("Psycholog z wyboru");
});

it("keeps the existing support section before a template is published", async () => {
    const { container } = render(await Home());
    expect(container.querySelector("#specjalizacja h2")?.textContent?.trim()).toBe("W czym mogę Ci pomóc?");
});

it("renders only visible cards from the published template at the public anchor", async () => {
    findActiveSupport.mockResolvedValue({
        title: "Jak mogę pomóc?", description: "Wsparcie", layout: "LIST", showReviews: false,
        items: [
            { id: "1", position: 0, title: "Relacje", description: "Opis", icon: "HEART", isVisible: true },
            { id: "2", position: 1, title: "Ukryta karta", description: "Opis", icon: "NONE", isVisible: false },
        ],
    });
    const { container } = render(await Home());
    expect(findActiveSupport).toHaveBeenLastCalledWith({
        where: { OR: [{ isActive: true }, { id: "default" }] },
        orderBy: { isActive: "desc" },
        include: { items: { orderBy: { position: "asc" } } },
    });
    expect(container.querySelector("#specjalizacja h2")?.textContent).toBe("Jak mogę pomóc?");
    expect(screen.getByText("Relacje")).toBeTruthy();
    expect(screen.queryByText("Ukryta karta")).toBeNull();
    expect(screen.queryByRole("link", { name: /ZnanyLekarz/ })).toBeNull();
});

it("renders the active section at the existing anchor", async () => {
    findActiveAbout.mockResolvedValue({
        ...aboutTemplateSchema.parse({ title: "Nowa biografia", biographyHtml: "<p>Treść publiczna</p>" }),
        id: "template", isActive: true, createdAt: new Date(), updatedAt: new Date(),
    });
    const { container } = render(await Home());
    expect(findActiveAbout).toHaveBeenLastCalledWith({
        where: { OR: [{ isActive: true }, { id: "default" }] },
        orderBy: { isActive: "desc" },
    });
    expect(container.querySelector("#o-mnie h2")?.textContent).toBe("Nowa biografia");
    expect(screen.getByText("Treść publiczna")).toBeTruthy();
    expect(screen.queryByText("Psycholog z wyboru,", { exact: false })).toBeNull();
});
