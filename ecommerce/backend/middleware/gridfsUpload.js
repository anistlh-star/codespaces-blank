import Busboy from "busboy";
import mongoose from "mongoose";
import path from "path";
import { getImageBucket } from "../config/gridfs.js";

const allowed = new Set(["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"]);
const maxSize = 8 * 1024 * 1024;
const cleanName = (name) => path.basename(name || "image").replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 100) || "image";

const middleware = ({ fieldName, maxFiles }) => (req, res, next) => {
  if (!req.is("multipart/form-data")) return next();
  let parser;
  try {
    parser = Busboy({ headers: req.headers, limits: { files: maxFiles, fileSize: maxSize, fields: 100, fieldSize: 1024 * 1024 } });
  } catch (error) { error.statusCode = 400; return next(error); }

  req.body = {};
  const tasks = [];
  let parseError = null, finished = false;
  const finalize = async (streamError) => {
    if (finished) return;
    finished = true;
    const results = await Promise.all(tasks);
    const files = results.filter(x => x.file).map(x => x.file);
    const error = streamError || parseError || results.find(x => x.error)?.error;
    if (error) {
      const bucket = getImageBucket();
      await Promise.allSettled(files.map(x => bucket.delete(new mongoose.Types.ObjectId(x.id))));
      return next(error);
    }
    req.files = files.map(x => ({ id:x.id, filename:x.id, originalname:x.name, mimetype:x.type, size:x.size }));
    req.file = req.files[0];
    next();
  };
  parser.on("field", (name, value) => { req.body[name] = value; });
  parser.on("filesLimit", () => { parseError ||= Object.assign(new Error("Too many images uploaded"), { statusCode:400 }); });
  parser.on("fieldsLimit", () => { parseError ||= Object.assign(new Error("Too many fields uploaded"), { statusCode:400 }); });
  parser.on("file", (name, stream, info) => {
    if (name !== fieldName) { stream.resume(); parseError ||= Object.assign(new Error("Unexpected upload field"), { statusCode:400 }); return; }
    if (!allowed.has(info.mimeType)) { stream.resume(); parseError ||= Object.assign(new Error("Unsupported image type"), { statusCode:400 }); return; }
    const id = new mongoose.Types.ObjectId(), bucket = getImageBucket(), filename = cleanName(info.filename);
    const dest = bucket.openUploadStreamWithId(id, filename, { metadata: { contentType: info.mimeType, originalName: filename } });
    tasks.push(new Promise(resolve => {
      let settled = false;
      const fail = error => { if (settled) return; settled = true; dest.destroy(); resolve({error}); };
      stream.once("limit", () => fail(Object.assign(new Error("Each image must be 8 MB or smaller"), {statusCode:413})));
      stream.once("error", fail); dest.once("error", fail);
      dest.once("finish", () => { if (!settled) { settled = true; resolve({file:{id:id.toString(),name:filename,type:info.mimeType,size:stream.bytesRead||0}}); } });
      stream.pipe(dest);
    }));
  });
  parser.once("error", error => { error.statusCode=400; void finalize(error); });
  parser.once("finish", () => void finalize());
  req.once("aborted", () => void finalize(Object.assign(new Error("Upload interrupted"), {statusCode:400})));
  req.pipe(parser);
};
export const uploadSingle = middleware({fieldName:"image",maxFiles:1});
export const uploadMultiple = middleware({fieldName:"images",maxFiles:5});
