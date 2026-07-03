import { NextResponse } from "next/server";
import { uploadFile } from "@/lib/mongodb/gridfs";

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // Validate file size (max 4MB to fit within Vercel's 4.5MB payload limit)
    if (file.size > 4 * 1024 * 1024) {
      return NextResponse.json(
        { error: "File too large (max 4MB)" },
        { status: 400 },
      );
    }

    // Convert to buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Upload to GridFS
    const result = await uploadFile(buffer, file.name, file.type);

    return NextResponse.json({
      url: result.url,
      id: result.id,
    });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: error.message || "Upload failed" },
      { status: 500 },
    );
  }
}
