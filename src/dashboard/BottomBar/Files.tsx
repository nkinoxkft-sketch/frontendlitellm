export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
const MAX_IMAGE_DIMENSION = 1568;      // px, a hosszabb oldalra
const JPEG_QUALITY = 0.85;
const COMPRESS_THRESHOLD = 1 * 1024 * 1024; // 1 MB felett mindig tömörítünk

const ALLOWED_MIME_TYPES = [
    "image/jpeg",
    "image/png",
    "image/gif",
    "image/webp",
    "image/heic",
    "image/heif",
    "application/pdf",
    "text/plain",
    "text/markdown",
    "text/csv",
];

const ALLOWED_EXTENSIONS = [
    "jpg", "jpeg", "png", "gif", "webp", "heic", "heif",
    "pdf", "txt", "md", "csv",
];

const getExt = (file: File) => file.name.split(".").pop()?.toLowerCase() ?? "";

export const isAllowedType = (file: File) =>
    ALLOWED_MIME_TYPES.includes(file.type) || ALLOWED_EXTENSIONS.includes(getExt(file));

export const isHeic = (file: File) =>
    file.type === "image/heic" ||
    file.type === "image/heif" ||
    ["heic", "heif"].includes(getExt(file));

export const isImage = (file: File) =>
    file.type.startsWith("image/") || isHeic(file);

// HEIC -> JPEG blob (böngészőben nem natívan támogatott, kell hozzá a heic2any)
export const heicToJpegBlob = async (file: File): Promise<Blob> => {
    const heic2any = (await import("heic2any")).default;
    const result = await heic2any({
        blob: file,
        toType: "image/jpeg",
        quality: JPEG_QUALITY,
    });
    return Array.isArray(result) ? result[0] : result;
};

export const compressImage = async (file: File): Promise<File> => {
    // GIF-et nem nyúlunk, mert az animáció elveszne
    if (file.type === "image/gif") return file;

    let source: Blob = file;
    if (isHeic(file)) {
        source = await heicToJpegBlob(file);
    } else if (file.size <= COMPRESS_THRESHOLD) {
        return file; // kicsi kép, nem kell bántani
    }

    // imageOrientation: "from-image" -> az EXIF forgatást is figyelembe veszi
    const bitmap = await createImageBitmap(source, { imageOrientation: "from-image" });

    const scale = Math.min(1, MAX_IMAGE_DIMENSION / Math.max(bitmap.width, bitmap.height));
    const width = Math.round(bitmap.width * scale);
    const height = Math.round(bitmap.height * scale);

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas nem elérhető");

    // Fehér háttér, mert a PNG átlátszóság JPEG-ben feketére sülne
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();

    const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", JPEG_QUALITY)
    );
    if (!blob) throw new Error("Tömörítés sikertelen");

    const newName = file.name.replace(/\.[^.]+$/, "") + ".jpg";
    return new File([blob], newName, { type: "image/jpeg", lastModified: Date.now() });
};

