import { NextResponse } from "next/server";
import crypto from "crypto";

export async function POST(request) {
  try {
    const { paramsToSign } = await request.json();

    if (!paramsToSign || Object.keys(paramsToSign).length === 0) {
      return NextResponse.json(
        { error: "Missing parameters to sign" },
        { status: 400 }
      );
    }

    const apiSecret = process.env.CLOUDINARY_API_SECRET;
    if (!apiSecret) {
      return NextResponse.json(
        { error: "Cloudinary API secret is not configured" },
        { status: 500 }
      );
    }

    // Sort parameters alphabetically and serialize as required by Cloudinary
    const sortedKeys = Object.keys(paramsToSign).sort();
    const serializedParams = sortedKeys
      .map((key) => `${key}=${paramsToSign[key]}`)
      .join("&");

    // Append API secret and create SHA-1 hash signature
    const stringToSign = serializedParams + apiSecret;
    const signature = crypto
      .createHash("sha1")
      .update(stringToSign)
      .digest("hex");

    return NextResponse.json({ signature });
  } catch (error) {
    console.error("Cloudinary signing error:", error);
    return NextResponse.json(
      { error: "Failed to generate upload signature" },
      { status: 500 }
    );
  }
}
