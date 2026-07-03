import { GridFSBucket, ObjectId } from "mongodb";
import { Readable } from "stream";
import clientPromise from "./client";

async function getBucket() {
  const client = await clientPromise;
  const db = client.db();
  return new GridFSBucket(db, { bucketName: "uploads" });
}

export async function uploadFile(buffer, filename, contentType) {
  const bucket = await getBucket();

  const uploadStream = bucket.openUploadStream(filename, {
    metadata: {
      contentType,
      uploadedAt: new Date(),
      originalName: filename,
    },
  });

  // Convert buffer to readable stream and pipe to GridFS
  const readable = Readable.from(buffer);
  await new Promise((resolve, reject) => {
    readable.pipe(uploadStream).on("finish", resolve).on("error", reject);
  });

  const id = uploadStream.id.toString();
  return {
    id,
    url: `/api/files/${id}`,
  };
}

export async function getFileStream(fileId) {
  const bucket = await getBucket();
  const objectId = new ObjectId(fileId);

  // Get file metadata
  const files = await bucket.find({ _id: objectId }).toArray();
  if (files.length === 0) return null;

  const file = files[0];
  const stream = bucket.openDownloadStream(objectId);

  return {
    stream,
    contentType: file.metadata?.contentType || "application/octet-stream",
    filename: file.filename,
    length: file.length,
  };
}

export async function deleteFile(fileId) {
  const bucket = await getBucket();
  await bucket.delete(new ObjectId(fileId));
}
