import { NextResponse } from "next/server";
import { listSkinCreatives, createSkinCreative } from "@/controllers/SkinCreativeController";

export const dynamic = "force-dynamic";

export async function GET(request) {
    const { status, body } = await listSkinCreatives(request);
    return NextResponse.json(body, { status });
}

export async function POST(request) {
    const { status, body } = await createSkinCreative(request);
    return NextResponse.json(body, { status });
}
