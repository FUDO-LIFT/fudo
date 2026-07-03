import { NextResponse } from "next/server";
import { getFileStream } from "@/lib/mongodb/gridfs";

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const file = await getFileStream(id);

    if (!file) {
      return NextResponse.json({ error: "File not found" }, { status: 404 });
    }

    // Collect chunks from the stream
    const chunks = [];
    for await (const chunk of file.stream) {
      chunks.push(Buffer.from(chunk));
    }
    const buffer = Buffer.concat(chunks);

    return new NextResponse(buffer, {
      headers: {
        "Content-Type": file.contentType,
        "Content-Length": file.length.toString(),
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (error) {
    console.error("File serving error:", error);
    return NextResponse.json(
      { error: "Failed to serve file" },
      { status: 500 },
    );
  }
}
