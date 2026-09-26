import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";
import multer, { FileFilterCallback } from "multer";
import { Request } from "express";
import { ValidationError } from "../lib/errors";

const UPLOADS_ROOT = path.join(__dirname, "..", "..", "uploads");
const SERVICIOS_DIR = path.join(UPLOADS_ROOT, "servicios");

fs.mkdirSync(SERVICIOS_DIR, { recursive: true });

const TIPOS_PERMITIDOS = new Set(["image/jpeg", "image/png", "image/webp"]);
const CINCO_MB = 5 * 1024 * 1024;

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, SERVICIOS_DIR);
  },
  filename: (_req, file, cb) => {
    cb(null, `${randomUUID()}${path.extname(file.originalname).toLowerCase()}`);
  },
});

function fileFilter(_req: Request, file: Express.Multer.File, cb: FileFilterCallback) {
  if (!TIPOS_PERMITIDOS.has(file.mimetype)) {
    cb(new ValidationError("Solo se permiten imágenes JPG, JPEG, PNG o WEBP"));
    return;
  }
  cb(null, true);
}

export const uploadImagenesServicio = multer({
  storage,
  fileFilter,
  limits: { fileSize: CINCO_MB },
}).array("imagenes", 10);

// "servicios/<archivo>", relativo a uploads/ — lo que se guarda en la base.
export function rutaRelativaDeArchivo(nombreArchivo: string): string {
  return path.posix.join("servicios", nombreArchivo);
}

export function rutaAbsolutaDeArchivo(rutaRelativa: string): string {
  return path.join(UPLOADS_ROOT, rutaRelativa);
}
