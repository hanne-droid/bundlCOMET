import { S3Client, GetObjectCommand, HeadObjectCommand } from "@aws-sdk/client-s3";
import { NextRequest, NextResponse } from "next/server";
import { Readable } from "stream";

export const maxDuration = 60;

const s3 = new S3Client({
  region: "auto",
  endpoint: process.env.R2_ENDPOINT!,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID!.trim(),
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!.trim(),
  },
});

export async function GET(request: NextRequest) {
  const range = request.headers.get("range");

  // Get file size first
  const head = await s3.send(new HeadObjectCommand({ Bucket: "kpn-sparrow", Key: "video.mp4" }));
  const fileSize = head.ContentLength!;

  let start = 0;
  let end = fileSize - 1;
  let status = 200;

  const resHeaders = new Headers();
  resHeaders.set("Content-Type", "video/mp4");
  resHeaders.set("Accept-Ranges", "bytes");

  if (range) {
    const match = range.match(/bytes=(\d+)-(\d*)/);
    if (match) {
      start = parseInt(match[1]);
      end = match[2] ? parseInt(match[2]) : Math.min(start + 10 * 1024 * 1024, fileSize - 1);
    }
    resHeaders.set("Content-Range", `bytes ${start}-${end}/${fileSize}`);
    resHeaders.set("Content-Length", String(end - start + 1));
    status = 206;
  } else {
    resHeaders.set("Content-Length", String(fileSize));
  }

  const r2 = await s3.send(new GetObjectCommand({
    Bucket: "kpn-sparrow",
    Key: "video.mp4",
    Range: `bytes=${start}-${end}`,
  }));

  const nodeStream = r2.Body as Readable;
  const webStream = Readable.toWeb(nodeStream) as ReadableStream;

  return new NextResponse(webStream, { status, headers: resHeaders });
}
