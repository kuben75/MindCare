import { describe, it, expect, vi, afterEach } from "vitest";
import { fitWithin, MAX_UPLOAD_BYTES, uploadImage, ImageUploadError, prepareImageForUpload } from "@/lib/image-upload";

describe("fitWithin", () => {
    it("downscales the longer side to 2000px keeping the aspect ratio", () => {
        expect(fitWithin(4000, 3000)).toEqual({ width: 2000, height: 1500 });
        expect(fitWithin(3024, 4032)).toEqual({ width: 1500, height: 2000 });
    });
    it("never upscales", () => {
        expect(fitWithin(1200, 800)).toEqual({ width: 1200, height: 800 });
    });
});

describe("upload limits", () => {
    afterEach(() => vi.unstubAllGlobals());

    it("stays below Vercel's ~4.5 MB request body limit", () => {
        expect(MAX_UPLOAD_BYTES).toBeLessThan(4.3 * 1024 * 1024);
    });

    it("rejects non-images and oversized GIFs before uploading", async () => {
        await expect(prepareImageForUpload(new File(["x"], "a.pdf", { type: "application/pdf" }))).rejects.toBeInstanceOf(ImageUploadError);
        const bigGif = new File([new Uint8Array(MAX_UPLOAD_BYTES + 1)], "a.gif", { type: "image/gif" });
        await expect(prepareImageForUpload(bigGif)).rejects.toThrow(/za duży/);
    });

    it("turns a 413 into a readable message", async () => {
        vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ status: 413, ok: false, json: async () => ({}) }));
        const gif = new File([new Uint8Array(10)], "a.gif", { type: "image/gif" });
        await expect(uploadImage(gif)).rejects.toThrow(/za duży dla serwera/);
    });

    it("returns the uploaded URL on success", async () => {
        vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ status: 201, ok: true, json: async () => ({ success: 1, file: { url: "https://blob/x.gif" } }) }));
        const gif = new File([new Uint8Array(10)], "a.gif", { type: "image/gif" });
        await expect(uploadImage(gif)).resolves.toBe("https://blob/x.gif");
    });
});

describe("decoding fallbacks (photo #2 could not be uploaded)", () => {
    afterEach(() => {
        vi.unstubAllGlobals();
        vi.restoreAllMocks();
        vi.doUnmock("heic-to/csp");
    });

    const fakeBitmap = (width: number, height: number) => ({ width, height, close: vi.fn() });

    it("recognises iPhone HEIC files even without a MIME type", async () => {
        const { isHeic } = await import("@/lib/image-upload");
        expect(isHeic(new File(["x"], "IMG_0001.HEIC", { type: "" }))).toBe(true);
        expect(isHeic(new File(["x"], "a.jpg", { type: "image/heif" }))).toBe(true);
        expect(isHeic(new File(["x"], "a.jpg", { type: "image/jpeg" }))).toBe(false);
    });

    it("retries without options when the browser rejects imageOrientation (older Safari/Firefox)", async () => {
        const { decodeImage } = await import("@/lib/image-upload");
        const create = vi.fn()
            .mockRejectedValueOnce(new TypeError("The provided value 'from-image' is not a valid enum value"))
            .mockResolvedValueOnce(fakeBitmap(4032, 3024));
        vi.stubGlobal("createImageBitmap", create);

        const decoded = await decodeImage(new Blob(["x"], { type: "image/jpeg" }));
        expect(create).toHaveBeenCalledTimes(2);
        expect(create.mock.calls[1]).toHaveLength(1);
        expect(decoded).toMatchObject({ width: 4032, height: 3024 });
    });

    it("downscales a large photo even when the first decode attempt throws", async () => {
        vi.stubGlobal("createImageBitmap", vi.fn()
            .mockRejectedValueOnce(new TypeError("bad option"))
            .mockResolvedValueOnce(fakeBitmap(4032, 3024)));
        const drawImage = vi.fn();
        vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({ drawImage } as unknown as CanvasRenderingContext2D);
        vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation(function (cb) {
            cb(new Blob([new Uint8Array(900 * 1024)], { type: "image/webp" }));
        });

        const big = new File([new Uint8Array(6 * 1024 * 1024)], "IMG_1234.jpg", { type: "image/jpeg" });
        const prepared = await prepareImageForUpload(big);

        expect(drawImage).toHaveBeenCalledWith(expect.anything(), 0, 0, 2000, 1500);
        expect(prepared.type).toBe("image/webp");
        expect(prepared.name).toBe("IMG_1234.webp");
        expect(prepared.size).toBeLessThanOrEqual(MAX_UPLOAD_BYTES);
    });

    it("converts HEIC to JPEG when the browser can't decode it (Chrome/Edge)", async () => {
        const jpeg = new Blob([new Uint8Array(300 * 1024)], { type: "image/jpeg" });
        const heicTo = vi.fn().mockResolvedValue(jpeg);
        vi.doMock("heic-to/csp", () => ({ heicTo }));
        vi.resetModules();
        const { prepareImageForUpload: prepare } = await import("@/lib/image-upload");

        // First pass (HEIC): every decoder fails. Second pass (converted JPEG): decodes fine.
        vi.stubGlobal("createImageBitmap", vi.fn().mockImplementation(async (blob: Blob) => {
            if (blob.type === "image/jpeg") return fakeBitmap(1200, 900);
            throw new Error("unsupported");
        }));
        vi.stubGlobal("Image", class { set src(_v: string) { setTimeout(() => this.onerror?.(), 0); } onerror?: () => void; onload?: () => void; });

        const heic = new File([new Uint8Array(2 * 1024 * 1024)], "IMG_0001.HEIC", { type: "" });
        const prepared = await prepare(heic);

        expect(heicTo).toHaveBeenCalledWith(expect.objectContaining({ type: "image/jpeg" }));
        expect(prepared.type).toBe("image/jpeg");
        expect(prepared.name).toBe("IMG_0001.jpg");
    });

    it("does not pass an undecodable non-JPG/PNG file through to the server", async () => {
        vi.stubGlobal("createImageBitmap", vi.fn().mockRejectedValue(new Error("unsupported")));
        vi.stubGlobal("Image", class { set src(_v: string) { setTimeout(() => this.onerror?.(), 0); } onerror?: () => void; });
        await expect(prepareImageForUpload(new File(["x"], "a.tiff", { type: "image/tiff" }))).rejects.toThrow(/Nie udało się odczytać/);
    });
});

describe("hero template schema", () => {
    it("accepts an empty button link when the button is hidden, rejects it when shown", async () => {
        const { heroTemplateSchema } = await import("@/schemas/hero");
        const base = { title: "T", subtitle: "S", imageUrl: "https://x.public.blob.vercel-storage.com/a.webp" };
        expect(heroTemplateSchema.safeParse({ ...base, showPrimaryButton: false, primaryButtonLink: "" }).success).toBe(true);
        expect(heroTemplateSchema.safeParse({ ...base, showPrimaryButton: true, primaryButtonLink: "" }).success).toBe(false);
        expect(heroTemplateSchema.safeParse({ ...base, showPrimaryButton: true, primaryButtonLink: "/#o-mnie" }).success).toBe(true);
    });
});
