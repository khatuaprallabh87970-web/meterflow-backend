import express from "express";
import { createCheckoutSession } from "../controllers/paymentController.js";
import { savePayment } from "../controllers/paymentController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import { getPayments } from "../controllers/paymentController.js";
import { handleWebhook } from "../controllers/paymentController.js";

const router = express.Router();

router.post("/checkout", authMiddleware, createCheckoutSession);
router.post("/save", authMiddleware, savePayment);

router.post(
  "/webhook",
  express.raw({ type: "application/json" }),
  handleWebhook
);

router.get("/", authMiddleware, getPayments);

export default router;