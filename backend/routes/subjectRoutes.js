
const express = require("express");
const router = express.Router();

const {
  createSubject,
  getSubjects,
  getSubjectById,
  updateSubject,
  deleteSubject,
} = require("../controllers/subjectController");
const { generateSummary } = require("../controllers/aiController");
const { protect } = require("../middleware/authMiddleware");

router
  .route("/")
  .post(protect, createSubject)
  .get(protect, getSubjects);
router.post("/:id/summary", protect, generateSummary);
router
  .route("/:id")
  .get(protect, getSubjectById)
  .put(protect, updateSubject)
  .delete(protect, deleteSubject);

module.exports = router;