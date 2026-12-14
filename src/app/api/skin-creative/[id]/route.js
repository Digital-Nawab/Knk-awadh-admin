import { NextResponse } from "next/server";
import {
    getSkinCreative,
    updateSkinCreative,
    deleteSkinCreative,
    toggleSkinCreativeStatus,
} from "@/controllers/SkinCreativeController";

export const dynamic = "force-dynamic";

export async function GET(request, { params }) {
    const { id } = await params;
    const { status, body } = await getSkinCreative(id, request);
    return NextResponse.json(body, { status });
}

export async function PATCH(request, { params }) {
    const { id } = await params;
    const contentType = request.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
        try {
            const clone = request.clone();
            const bodyData = await clone.json();
            if (Object.keys(bodyData).length === 1 && ("isActive" in bodyData || "is_active" in bodyData)) {
                const { status, body } = await toggleSkinCreativeStatus(id, request);
                return NextResponse.json(body, { status });
            }
        } catch {
            // fallback to full update
        }
    }
    const { status, body } = await updateSkinCreative(id, request);
    return NextResponse.json(body, { status });
}

export async function PUT(request, { params }) {
    const { id } = await params;
    const { status, body } = await updateSkinCreative(id, request);
    return NextResponse.json(body, { status });
}

export async function DELETE(request, { params }) {
    const { id } = await params;
    const { status, body } = await deleteSkinCreative(id, request);
    return NextResponse.json(body, { status });
}
