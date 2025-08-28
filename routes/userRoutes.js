import express from "express";
import {
  registerUser,
  loginUser,
  getUserProfile,
  uploadImage,
  getPosts,
  getUserById,
  getPostsByUser,
} from "../controllers/userController.js";
import protect from "../middleware/middleware.js";
import multer from "multer";

const upload = multer({ storage: multer.memoryStorage() });

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/profile", protect, getUserProfile);
router.post("/post", upload.single("image"), protect, uploadImage);
router.get("/posts", getPosts);
router.get("/:id", getUserById);
router.get("/user/:id", getPostsByUser);

export default router;
