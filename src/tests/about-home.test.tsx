import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import Home from "@/app/page";
import { aboutTemplateSchema } from "@/schemas/about";

const findActiveAbout = vi.hoisted(() => vi.fn());
vi.mock("@/infrastructure/prisma", () => ({
    default: {
        heroTemplate: { findFirst: vi.fn().mockResolvedValue(null) },
        aboutTemplate: { findFirst: findActiveAbout },
    },
}));

vi.mock("@/components/sections/Hero", () => ({ Hero: () => null }));
vi.mock("@/components/sections/Specializations", () => ({ Specializations: () => null }));
vi.mock("@/components/sections/Pricing", () => ({ Pricing: () => null }));
vi.mock("@/components/sections/Calendar", () => ({ Calendar: () => null }));
vi.mock("@/components/sections/Contact", () => ({ Contact: () => null }));
vi.mock("@/components/layout/HeroPreview", () => ({ HeroPreview: () => null }));

it("shows the existing section when there is no active template", async () => {
    findActiveAbout.mockResolvedValue(null);
    const { container } = render(await Home());
    expect(container.querySelector("#o-mnie")?.textContent).toContain("Psycholog z wyboru");
});

it("renders the active section at the existing anchor", async () => {
    findActiveAbout.mockResolvedValue({
        ...aboutTemplateSchema.parse({ title: "Nowa biografia", biographyHtml: "<p>Treść publiczna</p>" }),
        id: "template", isActive: true, createdAt: new Date(), updatedAt: new Date(),
    });
    const { container } = render(await Home());
    expect(findActiveAbout).toHaveBeenLastCalledWith({ where: { isActive: true } });
    expect(container.querySelector("#o-mnie h2")?.textContent).toBe("Nowa biografia");
    expect(screen.getByText("Treść publiczna")).toBeTruthy();
    expect(screen.queryByText("Psycholog z wyboru,", { exact: false })).toBeNull();
});
