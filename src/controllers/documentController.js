import {
  createDocumentHandler,
  getAllDocumentsHandler,
  getDocumentByIdHandler,
  updateDocumentHandler,
  deleteDocumentHandler
} from "../handlers/documentHandler.js";

function sendError(res, error, fallback = "Request failed.") {
  console.error(error);
  return res.status(error.status || 500).json({
    success: false,
    message: error.message || fallback
  });
}

export async function createDocument(req, res) {
  try {
    const data = await createDocumentHandler({
      title: req.body.title,
      content: req.body.content,
      ownerEmail: req.body.ownerEmail,
      file: req.file
    });
    return res.status(201).json({ success: true, message: "Document created.", data });
  } catch (error) {
    return sendError(res, error, "Could not create document.");
  }
}

export async function getAllDocuments(req, res) {
  try {
    const data = await getAllDocumentsHandler();
    return res.json({ success: true, count: data.length, data });
  } catch (error) {
    return sendError(res, error, "Could not fetch documents.");
  }
}

export async function getDocumentById(req, res) {
  try {
    const data = await getDocumentByIdHandler(req.params.id);
    return res.json({ success: true, data });
  } catch (error) {
    return sendError(res, error, "Could not fetch document.");
  }
}

export async function updateDocument(req, res) {
  try {
    const data = await updateDocumentHandler({
      id: req.params.id,
      title: req.body.title,
      content: req.body.content,
      file: req.file
    });
    return res.json({ success: true, message: "Document updated.", data });
  } catch (error) {
    return sendError(res, error, "Could not update document.");
  }
}

export async function deleteDocument(req, res) {
  try {
    await deleteDocumentHandler(req.params.id);
    return res.json({ success: true, message: "Document deleted." });
  } catch (error) {
    return sendError(res, error, "Could not delete document.");
  }
}
