import { mkdir } from "fs/promises";
import path from "path";
import { jwtVerify } from "jose";
import SkinCreativeModel from "@/models/SkinCreativeModel";
import { getSafeOriginalFilename, writeUploadBuffer, deleteUploadFile } from "@/lib/uploadHelper";

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/jpg"];
const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024;
const UPLOAD_DIR = path.join(process.cwd(), "public", "admin-assets", "skin-creative");
const UPLOAD_URL_PREFIX = "/admin-assets/skin-creative/";
const SECRET = new TextEncoder().encode(
    process.env.JWT_SECRET || "knk_awadh_jwt_secret_key_2026_secure"
);

function extractTokenFromRequest(request) {
    if (!request) return null;

    // NextRequest cookies API
    if (request.cookies && typeof request.cookies.get === "function") {
        const cookieToken = request.cookies.get("token")?.value;
        if (cookieToken) return cookieToken;
    }

    // Fallback: parse Cookie header manually
    const cookieHeader = request.headers?.get?.("cookie") || "";
    if (!cookieHeader) return null;

    const pairs = cookieHeader.split(";");
    for (const pair of pairs) {
        const idx = pair.indexOf("=");
        if (idx === -1) continue;
        const key = pair.slice(0, idx).trim();
        if (key === "token") {
            return decodeURIComponent(pair.slice(idx + 1).trim());
        }
    }
    return null;
}

async function verifyAdminAuth(request) {
    const token = extractTokenFromRequest(request);
    if (!token) return null;
    try {
        const { payload } = await jwtVerify(token, SECRET);
        return payload;
    } catch {
        return null;
    }
}

function parseBooleanFlag(value, defaultValue = true) {
    if (value === null || value === undefined) return defaultValue;
    return value === "true" || value === true || value === "1" || value === 1;
}

function validateImageFile(file) {
    if (!IMAGE_TYPES.includes(file.type)) {
        return `Invalid image type for "${file.name}". Only JPG, PNG, WEBP, and AVIF are allowed.`;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
        return `File "${file.name}" exceeds the 15MB size limit.`;
    }
    return null;
}

export async function listSkinCreatives(request) {
    try {
        let activeOnly = false;
        let status = "all";
        let search = null;

        if (request && request.url) {
            const { searchParams } = new URL(request.url);
            activeOnly = searchParams.get("activeOnly") === "true";
            status = searchParams.get("status") || "all";
            search = searchParams.get("search");
        }

        // Public callers may only list active creatives; full/hidden listing requires admin session
        if (!activeOnly) {
            const admin = await verifyAdminAuth(request);
            if (!admin) {
                return { status: 401, body: { error: "Unauthorized. Admin authentication required." } };
            }
        }

        const creatives = await SkinCreativeModel.getAll({ activeOnly, status, search });
        return { status: 200, body: { creatives } };
    } catch (error) {
        console.error("List skin creatives error:", error);
        return { status: 500, body: { error: error.message || "Failed to load skin creatives." } };
    }
}

export async function getSkinCreative(id, request) {
    try {
        const creative = await SkinCreativeModel.getById(id);
        if (!creative) {
            return { status: 404, body: { error: "Skin creative not found." } };
        }
        if (!creative.isActive) {
            const admin = await verifyAdminAuth(request);
            if (!admin) {
                return { status: 401, body: { error: "Unauthorized. Admin authentication required." } };
            }
        }
        return { status: 200, body: { creative } };
    } catch (error) {
        console.error("Get skin creative error:", error);
        return { status: 500, body: { error: error.message || "Failed to fetch skin creative." } };
    }
}

export async function createSkinCreative(request) {
    try {
        const admin = await verifyAdminAuth(request);
        if (!admin) {
            return { status: 401, body: { error: "Unauthorized. Admin authentication required." } };
        }

        await mkdir(UPLOAD_DIR, { recursive: true });

        const contentType = request.headers.get("content-type") || "";
        let title = "";
        let altText = "";
        let imageUrl = "";
        let displayOrder = null;
        let isActive = true;

        if (contentType.includes("multipart/form-data")) {
            const formData = await request.formData();

            altText = (formData.get("altText") || formData.get("alt_text") || formData.get("title") || "").trim();
            title = (formData.get("title") || altText || "").trim();

            const orderRaw = formData.get("displayOrder") ?? formData.get("display_order");
            if (orderRaw !== null && orderRaw !== undefined && orderRaw !== "" && !isNaN(Number(orderRaw))) {
                displayOrder = Math.max(1, parseInt(orderRaw, 10));
            }

            const activeRaw = formData.get("isActive") ?? formData.get("is_active");
            isActive = parseBooleanFlag(activeRaw, true);

            const file = formData.get("image") || formData.get("file");
            if (file && typeof file !== "string" && file.size > 0) {
                const validationErr = validateImageFile(file);
                if (validationErr) {
                    return { status: 400, body: { error: validationErr } };
                }
                const { fileName, filePath } = await getSafeOriginalFilename(UPLOAD_DIR, file.name, ".webp");
                const buffer = Buffer.from(await file.arrayBuffer());
                await writeUploadBuffer(filePath, buffer);
                imageUrl = `${UPLOAD_URL_PREFIX}${fileName}`;
            } else {
                imageUrl = (formData.get("imageUrl") || formData.get("image_url") || "").trim();
            }
        } else {
            const data = await request.json();
            altText = (data.altText || data.alt_text || data.title || "").trim();
            title = (data.title || altText || "").trim();
            imageUrl = (data.imageUrl || data.image_url || "").trim();

            if (data.displayOrder !== undefined && data.displayOrder !== null && !isNaN(Number(data.displayOrder))) {
                displayOrder = Math.max(1, parseInt(data.displayOrder, 10));
            }
            if (data.isActive !== undefined) {
                isActive = Boolean(data.isActive);
            }
        }

        if (!altText && !title) {
            return { status: 400, body: { error: "Please provide image alt text / title." } };
        }

        if (!imageUrl) {
            return { status: 400, body: { error: "Please upload a 9:16 creative image or provide an image URL." } };
        }

        const creative = await SkinCreativeModel.create({
            title: title || altText,
            altText: altText || title,
            imageUrl,
            displayOrder,
            isActive,
        });

        return {
            status: 201,
            body: {
                success: true,
                message: "Skin creative created successfully.",
                creative,
            },
        };
    } catch (error) {
        console.error("Create skin creative error:", error);
        return { status: 500, body: { error: error.message || "Failed to create skin creative." } };
    }
}

export async function updateSkinCreative(id, request) {
    try {
        const admin = await verifyAdminAuth(request);
        if (!admin) {
            return { status: 401, body: { error: "Unauthorized. Admin authentication required." } };
        }

        await mkdir(UPLOAD_DIR, { recursive: true });

        const existing = await SkinCreativeModel.getById(id);
        if (!existing) {
            return { status: 404, body: { error: "Skin creative not found." } };
        }

        const contentType = request.headers.get("content-type") || "";
        const updateData = {};

        if (contentType.includes("multipart/form-data")) {
            const formData = await request.formData();

            if (formData.has("altText") || formData.has("alt_text")) {
                const alt = (formData.get("altText") || formData.get("alt_text") || "").trim();
                if (!alt) {
                    return { status: 400, body: { error: "Image alt text cannot be empty." } };
                }
                updateData.altText = alt;
                if (!formData.has("title")) updateData.title = alt;
            }
            if (formData.has("title")) {
                const t = (formData.get("title") || "").trim();
                if (t) updateData.title = t;
            }

            const orderRaw = formData.get("displayOrder") ?? formData.get("display_order");
            if (orderRaw !== null && orderRaw !== undefined && orderRaw !== "" && !isNaN(Number(orderRaw))) {
                updateData.displayOrder = Math.max(1, parseInt(orderRaw, 10));
            }

            if (formData.has("isActive") || formData.has("is_active")) {
                const activeRaw = formData.get("isActive") ?? formData.get("is_active");
                updateData.isActive = parseBooleanFlag(activeRaw, existing.isActive);
            }

            const file = formData.get("image") || formData.get("file");
            if (file && typeof file !== "string" && file.size > 0) {
                const validationErr = validateImageFile(file);
                if (validationErr) {
                    return { status: 400, body: { error: validationErr } };
                }
                const { fileName, filePath } = await getSafeOriginalFilename(UPLOAD_DIR, file.name, ".webp");
                const buffer = Buffer.from(await file.arrayBuffer());
                await writeUploadBuffer(filePath, buffer);
                updateData.imageUrl = `${UPLOAD_URL_PREFIX}${fileName}`;

                if (existing.imageUrl && existing.imageUrl.startsWith(UPLOAD_URL_PREFIX)) {
                    await deleteUploadFile(existing.imageUrl.replace(/^\/+/, ""));
                }
            } else if (formData.has("imageUrl") || formData.has("image_url")) {
                const url = (formData.get("imageUrl") || formData.get("image_url") || "").trim();
                if (url) updateData.imageUrl = url;
            }
        } else {
            const data = await request.json();
            if (data.altText !== undefined || data.alt_text !== undefined) {
                const alt = (data.altText ?? data.alt_text ?? "").trim();
                if (!alt) {
                    return { status: 400, body: { error: "Image alt text cannot be empty." } };
                }
                updateData.altText = alt;
                if (data.title === undefined) updateData.title = alt;
            }
            if (data.title !== undefined) {
                const t = (data.title || "").trim();
                if (t) updateData.title = t;
            }
            if (data.displayOrder !== undefined && data.displayOrder !== null && !isNaN(Number(data.displayOrder))) {
                updateData.displayOrder = Math.max(1, parseInt(data.displayOrder, 10));
            }
            if (data.isActive !== undefined) {
                updateData.isActive = Boolean(data.isActive);
            }
            if (data.imageUrl || data.image_url) {
                updateData.imageUrl = (data.imageUrl || data.image_url).trim();
            }
        }

        const updated = await SkinCreativeModel.update(id, updateData);
        return {
            status: 200,
            body: {
                success: true,
                message: "Skin creative updated successfully.",
                creative: updated,
            },
        };
    } catch (error) {
        console.error("Update skin creative error:", error);
        return { status: 500, body: { error: error.message || "Failed to update skin creative." } };
    }
}

export async function toggleSkinCreativeStatus(id, request) {
    try {
        const admin = await verifyAdminAuth(request);
        if (!admin) {
            return { status: 401, body: { error: "Unauthorized. Admin authentication required." } };
        }

        const body = await request.json();
        const isActive = Boolean(body.isActive ?? body.is_active);
        const updated = await SkinCreativeModel.updateStatus(id, isActive);
        if (!updated) {
            return { status: 404, body: { error: "Skin creative not found." } };
        }
        return {
            status: 200,
            body: {
                success: true,
                message: `Skin creative ${isActive ? "activated" : "hidden"} successfully.`,
                creative: updated,
            },
        };
    } catch (error) {
        console.error("Toggle skin creative status error:", error);
        return { status: 500, body: { error: error.message || "Failed to update status." } };
    }
}

export async function deleteSkinCreative(id, request) {
    try {
        const admin = await verifyAdminAuth(request);
        if (!admin) {
            return { status: 401, body: { error: "Unauthorized. Admin authentication required." } };
        }

        const creative = await SkinCreativeModel.getById(id);
        if (!creative) {
            return { status: 404, body: { error: "Skin creative not found." } };
        }

        await SkinCreativeModel.delete(id);

        if (creative.imageUrl && creative.imageUrl.startsWith(UPLOAD_URL_PREFIX)) {
            await deleteUploadFile(creative.imageUrl.replace(/^\/+/, ""));
        }

        return {
            status: 200,
            body: {
                success: true,
                message: "Skin creative deleted successfully.",
            },
        };
    } catch (error) {
        console.error("Delete skin creative error:", error);
        return { status: 500, body: { error: error.message || "Failed to delete skin creative." } };
    }
}
