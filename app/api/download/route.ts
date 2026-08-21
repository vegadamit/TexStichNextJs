import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    let fileUrl = searchParams.get("url");
    const fileName = searchParams.get("name") || "design.zip";

    if (!fileUrl) {
      return new NextResponse("Missing url parameter", { status: 400 });
    }

    // Fix double-decoding slash issue for Firebase Storage URLs
    if (fileUrl.includes("firebasestorage.googleapis.com") || fileUrl.includes("firebasestorage.app")) {
      const parts = fileUrl.split("/o/");
      if (parts.length === 2) {
        const domainAndBucket = parts[0];
        const rest = parts[1];
        const [path, query] = rest.split("?");
        // Decode first to prevent double-encoding %2F if it was already encoded
        const decodedPath = decodeURIComponent(path);
        const reEncodedPath = decodedPath.split("/").map(encodeURIComponent).join("%2F");
        fileUrl = `${domainAndBucket}/o/${reEncodedPath}${query ? "?" + query : ""}`;
      }
    }

    // Fetch the file from the remote Storage URL on the server side
    const response = await fetch(fileUrl);
    if (!response.ok) {
      return new NextResponse(`Failed to fetch file: ${response.statusText}`, { status: response.status });
    }

    const contentType = response.headers.get("content-type") || "application/octet-stream";
    const fileBuffer = await response.arrayBuffer();

    // Use standard Content-Disposition encoding for special characters
    const safeFileName = fileName.replace(/[/\\?%*:|"<>\s]/g, "_");

    return new NextResponse(Buffer.from(fileBuffer), {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Length": fileBuffer.byteLength.toString(),
        "Content-Disposition": `attachment; filename="${safeFileName}"; filename*=UTF-8''${encodeURIComponent(fileName)}`,
      },
    });
  } catch (e: any) {
    console.error("Error in download API route:", e);
    return new NextResponse(e.message || "Internal Server Error", { status: 500 });
  }
}
