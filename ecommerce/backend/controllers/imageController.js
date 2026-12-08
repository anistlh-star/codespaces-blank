import fs from "fs/promises";
import path from "path";
import mongoose from "mongoose";
import { getImageBucket } from "../config/gridfs.js";

export const getImageById = async (req,res,next) => {
  if (!mongoose.isValidObjectId(req.params.imageId)) return res.status(404).json({success:false,message:"Image not found"});
  try {
    const id = new mongoose.Types.ObjectId(req.params.imageId), bucket = getImageBucket();
    const [file] = await bucket.find({_id:id}).limit(1).toArray();
    if (!file) return res.status(404).json({success:false,message:"Image not found"});
    const types = new Set(["image/jpeg","image/png","image/webp","image/gif","image/avif"]);
    res.setHeader("Content-Type",types.has(file.metadata?.contentType)?file.metadata.contentType:"application/octet-stream");
    res.setHeader("X-Content-Type-Options","nosniff");
    res.setHeader("Cache-Control","public, max-age=86400");
    bucket.openDownloadStream(id).on("error",next).pipe(res);
  } catch(error) { next(error); }
};
export const deleteStoredImage = async (url) => {
  if (!url) return;
  const filename = path.basename(String(url));
  if (mongoose.isValidObjectId(filename)) {
    try { await getImageBucket().delete(new mongoose.Types.ObjectId(filename)); }
    catch(error) { if (error.code!==26 && error.codeName!=="NamespaceNotFound") throw error; }
    return;
  }
  try { await fs.unlink(path.join(process.cwd(),"uploads","images",filename)); }
  catch(error) { if(error.code!=="ENOENT") throw error; }
};
export const deleteImage = async (product) => {
  if (Array.isArray(product?.images)) await Promise.all(product.images.map(deleteStoredImage));
};
