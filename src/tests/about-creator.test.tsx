import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import AboutForm from "@/app/admin/dashboard/landing/about/AboutForm";
import TemplateActions from "@/app/admin/dashboard/landing/TemplateActions";
import { AboutTemplateSection } from "@/components/sections/AboutTemplateSection";
import { ConfirmContext } from "@/context/ConfirmContext";
import { aboutTemplateSchema } from "@/schemas/about";
import { uploadImage } from "@/lib/image-upload";

const router = vi.hoisted(() => ({ push: vi.fn(), refresh: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => router }));
vi.mock("@/lib/image-upload", () => ({
    ImageUploadError: class ImageUploadError extends Error {},
    prepareImageForUpload: vi.fn(async (file: File) => file),
    uploadImage: vi.fn(),
}));

const fetchRequest = vi.fn();
const content = aboutTemplateSchema.parse({ title: "Poznaj mnie", biographyHtml: "<p>Biografia</p>" });

beforeEach(() => {
    vi.clearAllMocks();
    fetchRequest.mockReset().mockResolvedValue(new Response(null, { status: 201 }));
    vi.stubGlobal("fetch", fetchRequest);
});

afterEach(() => vi.unstubAllGlobals());

describe("Kreator sekcji O mnie", () => {
    it("renders a live preview and saves sanitized draft content to the collection", async () => {
        render(<AboutForm />);
        fireEvent.change(screen.getByLabelText("Nagłówek", { exact: true }), { target: { value: "Psycholog" } });
        const editor = screen.getByRole("textbox", { name: "Biografia" });
        editor.innerHTML = "<p><strong>Biografia</strong></p><script>bad()</script>";
        fireEvent.input(editor);
        fireEvent.change(screen.getByLabelText("Kwalifikacje (po jednej w wierszu)"), { target: { value: "Psychologia\n\nTrauma\n" } });
        const preview = within(screen.getByRole("complementary", { name: "Podgląd na żywo" }));
        expect(preview.getByRole("heading", { name: "Psycholog" })).toBeTruthy();
        expect(preview.getByText("Biografia").tagName).toBe("STRONG");
        fireEvent.click(screen.getByText("Zapisz szkic"));

        await waitFor(() => expect(router.push).toHaveBeenCalledWith("/admin/dashboard/landing/about"));
        const [url, options] = fetchRequest.mock.calls[0];
        expect(url).toBe("/api/admin/about");
        expect(options.method).toBe("POST");
        expect(JSON.parse(options.body)).toMatchObject({
            title: "Psycholog", biographyHtml: "<p><strong>Biografia</strong></p>", qualifications: ["Psychologia", "Trauma"],
        });
        expect(JSON.parse(options.body)).not.toHaveProperty("isActive");
    });

    it("uploads a selected photo and updates the existing template", async () => {
        const originalUrl = globalThis.URL;
        vi.stubGlobal("URL", Object.assign(class extends originalUrl {}, {
            createObjectURL: vi.fn().mockReturnValue("blob:photo"),
            revokeObjectURL: vi.fn(),
        }));
        vi.mocked(uploadImage).mockResolvedValue("https://store.public.blob.vercel-storage.com/uploads/photo.webp");
        render(<AboutForm id="template" initial={content} isActive />);
        const image = new File(["photo"], "photo.webp", { type: "image/webp" });
        fireEvent.change(screen.getByLabelText("Zdjęcie", { exact: true }), { target: { files: [image] } });
        expect(await screen.findByText("photo.webp")).toBeTruthy();
        fireEvent.click(screen.getByText("Zapisz zmiany"));
        await waitFor(() => expect(router.refresh).toHaveBeenCalled());
        expect(uploadImage).toHaveBeenCalledWith(image);
        const [url, options] = fetchRequest.mock.calls[0];
        expect(url).toBe("/api/admin/about/template");
        expect(options.method).toBe("PUT");
        expect(JSON.parse(options.body).imageUrl).toContain("/uploads/photo.webp");
    });

    it("keeps the form open with the API error if saving fails", async () => {
        fetchRequest.mockResolvedValue(Response.json({ error: "Sesja wygasła" }, { status: 401 }));
        render(<AboutForm id="template" initial={content} />);
        fireEvent.click(screen.getByText("Zapisz zmiany"));
        expect((await screen.findByRole("alert")).textContent).toBe("Sesja wygasła");
        expect(router.push).not.toHaveBeenCalled();
    });

    it("only sends publication requests after confirmation", async () => {
        const confirm = vi.fn().mockResolvedValueOnce(false).mockResolvedValueOnce(true);
        render(
            <ConfirmContext.Provider value={confirm}>
                <TemplateActions section="about" templates={[{ id: "template", title: "Poznaj mnie", isActive: false }]} />
            </ConfirmContext.Provider>,
        );
        const publish = screen.getByRole("button", { name: "Opublikuj" });
        fireEvent.click(publish);
        await waitFor(() => expect(publish.hasAttribute("disabled")).toBe(false));
        expect(fetchRequest).not.toHaveBeenCalled();
        fireEvent.click(publish);
        expect((await screen.findByRole("status")).textContent).toContain("opublikowany");
        expect(fetchRequest).toHaveBeenCalledWith("/api/admin/about/template/activate", { method: "PATCH" });
    });

    it("preserves the public anchor and hides elements disabled in the template", () => {
        const { container } = render(<AboutTemplateSection id="o-mnie" content={{
            ...content, layout: "MINIMAL", imageUrl: "/hero-photo.jpg", quote: "Cytat",
            showQuote: false, qualifications: ["Psychologia"], showQualifications: false,
        }} />);
        expect(container.querySelector("#o-mnie h2")?.textContent).toBe("Poznaj mnie");
        expect(screen.queryByRole("img")).toBeNull();
        expect(screen.queryByText("Cytat")).toBeNull();
        expect(screen.queryByText("Psychologia")).toBeNull();
    });
});
