import mongoose from "mongoose";
let bucket;
export const getImageBucket = () => {
  const db = mongoose.connection.db;
  if (!db || mongoose.connection.readyState !== 1) {
    const error = new Error("MongoDB must be connected before accessing image storage");
    error.statusCode = 503; throw error;
  }
  if (!bucket) bucket = new mongoose.mongo.GridFSBucket(db, { bucketName: "productImages" });
  return bucket;
};
