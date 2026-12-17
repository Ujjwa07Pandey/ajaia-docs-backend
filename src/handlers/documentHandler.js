import { randomUUID } from "node:crypto";
import path from "node:path";
import { Document } from "../models/index.js";
import supabase, { STORAGE_BUCKET } from "../config/storage.js";

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ALLOWED_EXTENSIONS = new Set([".docx", ".txt", ".md"]);

function validateFile(file) {
  if (!file) return;
  const extension = path.extname(file.originalname || "").toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(extension)) {
    const error = new Error("Only .docx, .txt and .md files are allowed.");
    error.status = 400;
    throw error;
  }
  if (file.size > MAX_FILE_SIZE) {
    const error = new Error("File size must not exceed 10 MB.");
    error.status = 400;
    throw error;
  }
}

async function uploadToStorage(file) {
  validateFile(file);
  if (!file) return null;

  const extension = path.extname(file.originalname).toLowerCase();
  const safeBaseName = path.basename(file.originalname, extension)
    .replace(/[^a-zA-Z0-9-_]/g, "_")
    .slice(0, 80) || "document";
  const storagePath = `${randomUUID()}-${safeBaseName}${extension}`;

  const { error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(storagePath, file.buffer, {
      contentType: file.mimetype || "application/octet-stream",
      upsert: false
    });

  if (error) throw new Error(`Storage upload failed: ${error.message}`);
  return storagePath;
}

async function removeFromStorage(storagePath) {
  if (!storagePath) return;
  const { error } = await supabase.storage.from(STORAGE_BUCKET).remove([storagePath]);
  if (error) console.error("Storage cleanup failed:", error.message);
}

export async function createDocumentHandler({ title, content, ownerEmail, file }) {
  if (!ownerEmail) {
    const error = new Error("ownerEmail is required.");
    error.status = 400;
    throw error;
  }

  const storagePath = await uploadToStorage(file);
  try {
    return await Document.create({
      title: title?.trim() || file?.originalname || "Untitled Document",
      content: content ?? null,
      ownerEmail: ownerEmail.trim().toLowerCase(),
      fileName: file?.originalname ?? null,
      fileType: file?.mimetype ?? null,
      fileSize: file?.size ?? null,
      storagePath
    });
  } catch (error) {
    await removeFromStorage(storagePath);
    throw error;
  }
}

export async function getAllDocumentsHandler() {
  return Document.findAll({
    order: [["createdAt", "DESC"]],
    include: [{ association: "shares", attributes: ["id", "sharedWithEmail", "permission"] }]
  });
}

export async function getDocumentByIdHandler(id) {
  const document = await Document.findByPk(id, {
    include: [{ association: "shares", attributes: ["id", "sharedWithEmail", "permission"] }]
  });
  if (!document) {
    const error = new Error("Document not found.");
    error.status = 404;
    throw error;
  }

  let downloadUrl = null;
  if (document.storagePath) {
    const { data, error } = await supabase.storage
      .from(STORAGE_BUCKET)
      .createSignedUrl(document.storagePath, 10 * 60);
    if (error) throw new Error(`Could not create download URL: ${error.message}`);
    downloadUrl = data.signedUrl;
  }

  return { ...document.toJSON(), downloadUrl };
}

export async function updateDocumentHandler({ id, title, content, file }) {
  const document = await Document.findByPk(id);
  if (!document) {
    const error = new Error("Document not found.");
    error.status = 404;
    throw error;
  }

  const oldStoragePath = document.storagePath;
  const newStoragePath = file ? await uploadToStorage(file) : null;

  try {
    const updates = {};
    if (title !== undefined) updates.title = title.trim() || "Untitled Document";
    if (content !== undefined) updates.content = content;
    if (file) {
      updates.fileName = file.originalname;
      updates.fileType = file.mimetype;
      updates.fileSize = file.size;
      updates.storagePath = newStoragePath;
    }

    await document.update(updates);
    if (file && oldStoragePath) await removeFromStorage(oldStoragePath);
    return document;
  } catch (error) {
    if (newStoragePath) await removeFromStorage(newStoragePath);
    throw error;
  }
}

export async function deleteDocumentHandler(id) {
  const document = await Document.findByPk(id);
  if (!document) {
    const error = new Error("Document not found.");
    error.status = 404;
    throw error;
  }

  await document.destroy();
  await removeFromStorage(document.storagePath);
  return true;
}
