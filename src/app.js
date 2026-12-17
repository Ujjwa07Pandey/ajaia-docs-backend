import "dotenv/config";
import express from "express";
import cors from "cors";
import documentRoutes from "./routes/documentRoutes.js";

const app = express();

app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173"
}));
app.use(express.json({ limit: "10mb" }));

app.get("/", (req, res) => {
  res.json({ success: true, message: "Document Management API is running." });
});

app.use("/api/documents", documentRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 400).json({
    success: false,
    message: err.message || "Unexpected error."
  });
});

app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found." });
});

export default app;
