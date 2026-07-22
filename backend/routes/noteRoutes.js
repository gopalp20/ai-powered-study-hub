const express = require("express");
const router = express.Router();

const {
    createNote,
    getNotesBySubject,
    getNoteById,
    updateNote,
    deleteNote,
} = require("../controllers/noteController");

const { protect } = require("../middleware/authMiddleware");

// Create Note
router.post("/", protect, createNote);

// Get Notes by Subject
router.get("/subject/:subjectId", protect, getNotesBySubject);

// Get Single Note
router.get("/:id", protect, getNoteById);

// Update Note
router.put("/:id", protect, updateNote);

// Delete Note
router.delete("/:id", protect, deleteNote);

module.exports = router;