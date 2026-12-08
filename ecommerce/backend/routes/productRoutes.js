import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  AddProduct, DeleteProduct, getAllProducts, UpdateProduct, getSingleProductById,
  getProductBrand, getTrendingProducts, getProductsByUser, featuredProducts, newArrivals,
} from "../controllers/productController.js";
import { uploadMultiple } from "../middleware/gridfsUpload.js";

const router = express.Router();
router.get("/all", getAllProducts);
router.get("/brands", getProductBrand);
router.get("/trending", getTrendingProducts);
router.get("/featured", featuredProducts);
router.get("/new-arrivals", newArrivals);
// Keep this before /:id so it is not treated as a product identifier.
router.get("/my-products", protect, getProductsByUser);
router.get("/:id", getSingleProductById);

router.use(protect);
router.post("/add", uploadMultiple, AddProduct);
router.put("/:id", uploadMultiple, UpdateProduct);
router.delete("/:id", DeleteProduct);
export default router;
