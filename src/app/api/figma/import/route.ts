import { NextRequest, NextResponse } from "next/server";
import { extractFigmaFileKey } from "@/lib/figma";

const FIGMA_API_BASE = "https://api.figma.com/v1";

export async function POST(request: NextRequest) {
  try {
    const { figmaUrl } = await request.json();

    if (!figmaUrl || typeof figmaUrl !== "string") {
      return NextResponse.json(
        { error: "figmaUrl is required" },
        { status: 400 },
      );
    }

    const fileKey = extractFigmaFileKey(figmaUrl);
    if (!fileKey) {
      return NextResponse.json({ error: "Invalid Figma URL" }, { status: 400 });
    }

    const figmaToken = process.env.FIGMA_TOKEN;
    if (!figmaToken) {
      return NextResponse.json(
        { error: "FIGMA_TOKEN not configured" },
        { status: 500 },
      );
    }

    const figmaResponse = await fetch(`${FIGMA_API_BASE}/files/${fileKey}`, {
      headers: {
        "X-Figma-Token": figmaToken,
      },
    });

    if (!figmaResponse.ok) {
      const text = await figmaResponse.text();
      return NextResponse.json(
        { error: text },
        { status: figmaResponse.status },
      );
    }

    const figmaJson = await figmaResponse.json();

    // 🔥 RAW FIGMA JSON
    return NextResponse.json({
      type: "url",
      data: figmaJson,
    });
  } catch (err: any) {
    console.error("Figma import error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
