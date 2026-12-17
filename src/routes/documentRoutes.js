import { Router } from "express";
import multer from "multer";
import {
  createDocument,
  getAllDocuments,
  getDocumentById,
  updateDocument,
  deleteDocument
} from "../controllers/documentController.js";

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }
});

router.post("/", upload.single("file"), createDocument);
router.get("/", getAllDocuments);
router.get("/:id", getDocumentById);
router.put("/:id", upload.single("file"), updateDocument);
router.delete("/:id", deleteDocument);

export default router;
