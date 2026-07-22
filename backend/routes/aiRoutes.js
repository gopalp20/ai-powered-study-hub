const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const {  chatWithAI,generateSummary,generateQuiz,generateFlashcards } = require("../controllers/aiController");

router.post("/chat", protect, chatWithAI);
router.post("/subjects/:id/summary", protect, generateSummary);
router.post("/subjects/:id/quiz", protect, generateQuiz);
router.post("/subjects/:id/flashcards", protect, generateFlashcards);
module.exports = router;