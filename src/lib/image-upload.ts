/**
 * Client-side image preparation + upload for the admin editors (hero, blog).
 *
 * Vercel rejects request bodies above ~4.5 MB with HTTP 413 before our route even runs, and
 * phone photos are often 5–12 MB. Images are therefore downscaled (longest side ≤ MAX_DIMENSION)
 * and re-encoded as WebP in the browser before upload. GIFs are sent as-is (keeps animation).
 */

/** Must stay below Vercel's request body limit (multipart overhead included). */
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
export const MAX_DIMENSION = 2000;
const SKIP_BELOW_BYTES = 500 * 1024;

export class ImageUploadError extends Error {}

/** Scales (width, height) down so the longer side is at most `max`; never upscales. */
export function fitWithin(width: number, height: number, max = MAX_DIMENSION): { width: number; height: number } {
    const longest = Math.max(width, height);
    if (longest <= max) return { width, height };
    const ratio = max / longest;
    return { width: Math.round(width * ratio), height: Math.round(height * ratio) };
}

const formatMb = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(1)} MB`;

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> {
    return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

/** Formats the upload endpoint accepts as-is. */
const SERVER_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const UNREADABLE_MESSAGE = "Nie udało się odczytać zdjęcia. Zapisz je jako JPG lub PNG i spróbuj ponownie.";

/** iPhone photos: HEIC/HEIF. Windows often reports an empty MIME type for them, so check the extension too. */
export function isHeic(file: File): boolean {
    return /^image\/hei[cf](-sequence)?$/i.test(file.type) || /\.hei[cf]$/i.test(file.name);
}

type DecodedImage = { source: CanvasImageSource; width: number; height: number; release: () => void };

function decodeWithImageElement(file: Blob): Promise<DecodedImage> {
    return new Promise((resolve, reject) => {
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => resolve({
            source: img, width: img.naturalWidth, height: img.naturalHeight,
            release: () => URL.revokeObjectURL(url),
        });
        img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("decode failed")); };
        img.src = url;
    });
}

/**
 * Decodes an image, falling back step by step. Older Safari/Firefox throw a TypeError for the
 * `imageOrientation: "from-image"` option, which used to make every photo above 4 MB fail.
 */
export async function decodeImage(file: Blob): Promise<DecodedImage> {
    if (typeof createImageBitmap === "function") {
        for (const options of [{ imageOrientation: "from-image" } as ImageBitmapOptions, undefined]) {
            try {
                const bitmap = options ? await createImageBitmap(file, options) : await createImageBitmap(file);
                return { source: bitmap, width: bitmap.width, height: bitmap.height, release: () => bitmap.close() };
            } catch {
                // try the next decoder
            }
        }
    }
    // <img> honours EXIF orientation and decodes HEIC in Safari.
    return decodeWithImageElement(file);
}

async function convertHeicToJpeg(file: File): Promise<File> {
    try {
        // The "csp" build avoids eval/new Function (blocked by our CSP); it needs only
        // worker-src blob: and 'wasm-unsafe-eval', both allowed in next.config.ts.
        const { heicTo } = await import("heic-to/csp");
        const blob = await heicTo({ blob: file, type: "image/jpeg", quality: 0.9 });
        const baseName = file.name.replace(/\.[^.]*$/, "") || "zdjecie";
        return new File([blob], `${baseName}.jpg`, { type: "image/jpeg" });
    } catch {
        throw new ImageUploadError("Nie udało się przekonwertować zdjęcia HEIC z iPhone'a. Zapisz je jako JPG i spróbuj ponownie.");
    }
}

/** Downscales and re-encodes an image so it fits the upload limit. */
export async function prepareImageForUpload(file: File): Promise<File> {
    const heic = isHeic(file);
    if (!file.type.startsWith("image/") && !heic) {
        throw new ImageUploadError("Wybrany plik nie jest obrazem.");
    }

    if (file.type === "image/gif") {
        if (file.size > MAX_UPLOAD_BYTES) {
            throw new ImageUploadError(`GIF jest za duży (${formatMb(file.size)}). Maksymalnie ${formatMb(MAX_UPLOAD_BYTES)}.`);
        }
        return file;
    }

    let decoded: DecodedImage;
    try {
        decoded = await decodeImage(file);
    } catch {
        if (heic) {
            // Chrome/Edge/Firefox can't decode HEIC natively — convert it in the browser first.
            return prepareImageForUpload(await convertHeicToJpeg(file));
        }
        if (SERVER_TYPES.includes(file.type) && file.size <= MAX_UPLOAD_BYTES) return file;
        throw new ImageUploadError(UNREADABLE_MESSAGE);
    }

    const target = fitWithin(decoded.width, decoded.height);
    const alreadySmall = file.size <= SKIP_BELOW_BYTES && target.width === decoded.width && target.height === decoded.height;
    if (alreadySmall && ["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        decoded.release();
        return file;
    }

    const canvas = document.createElement("canvas");
    canvas.width = target.width;
    canvas.height = target.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
        decoded.release();
        if (SERVER_TYPES.includes(file.type) && file.size <= MAX_UPLOAD_BYTES) return file;
        throw new ImageUploadError("Twoja przeglądarka nie potrafi zmniejszyć zdjęcia. Wybierz mniejszy plik.");
    }
    ctx.drawImage(decoded.source, 0, 0, target.width, target.height);
    decoded.release();

    for (const quality of [0.85, 0.75, 0.6]) {
        let blob = await canvasToBlob(canvas, "image/webp", quality);
        // Very old browsers ignore WebP and return PNG — fall back to JPEG then.
        if (!blob || blob.type !== "image/webp") blob = await canvasToBlob(canvas, "image/jpeg", quality);
        if (blob && blob.size <= MAX_UPLOAD_BYTES) {
            const ext = blob.type === "image/webp" ? "webp" : "jpg";
            const baseName = file.name.replace(/\.[^.]*$/, "") || "zdjecie";
            return new File([blob], `${baseName}.${ext}`, { type: blob.type });
        }
    }

    throw new ImageUploadError("Nie udało się zmniejszyć zdjęcia poniżej limitu. Wybierz mniejszy plik.");
}

/** Prepares and uploads an image; returns its public URL or throws ImageUploadError with a readable message. */
export async function uploadImage(file: File): Promise<string> {
    const prepared = await prepareImageForUpload(file);
    const formData = new FormData();
    formData.append("image", prepared);

    let response: Response;
    try {
        response = await fetch("/api/admin/upload", { method: "POST", body: formData });
    } catch {
        throw new ImageUploadError("Brak połączenia z serwerem. Spróbuj ponownie.");
    }

    if (response.status === 413) {
        throw new ImageUploadError(`Plik jest za duży dla serwera. Maksymalny rozmiar to ${formatMb(MAX_UPLOAD_BYTES)}.`);
    }
    if (response.status === 401) {
        throw new ImageUploadError("Sesja wygasła. Zaloguj się ponownie.");
    }

    const data = await response.json().catch(() => null);
    if (!response.ok || !data?.file?.url) {
        throw new ImageUploadError(data?.error || "Nie udało się wgrać zdjęcia na serwer.");
    }
    return data.file.url as string;
}
