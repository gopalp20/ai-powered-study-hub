const Note = require("../models/Note");
const Subject = require("../models/Subject");

// @desc    Create Note
// @route   POST /api/notes
// @access  Private
const createNote = async (req, res) => {
    try {
        const { title, content, subject } = req.body;

        if (!title || !content || !subject) {
            return res.status(400).json({
                message: "Please provide title, content and subject",
            });
        }

        const existingSubject = await Subject.findOne({
            _id: subject,
            user: req.user._id,
        });

        if (!existingSubject) {
            return res.status(404).json({
                message: "Subject not found",
            });
        }

        const note = await Note.create({
            title,
            content,
            subject,
            user: req.user._id,
        });

        res.status(201).json(note);

    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};

// @desc    Get Notes of a Subject
// @route   GET /api/notes/subject/:subjectId
// @access  Private
const getNotesBySubject = async (req, res) => {
    try {

        const subject = await Subject.findOne({
            _id: req.params.subjectId,
            user: req.user._id,
        });

        if (!subject) {
            return res.status(404).json({
                message: "Subject not found",
            });
        }

        const notes = await Note.find({
            subject: req.params.subjectId,
            user: req.user._id,
        }).sort({ createdAt: -1 });

        res.status(200).json(notes);

    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};

// @desc    Get Single Note
// @route   GET /api/notes/:id
// @access  Private
const getNoteById = async (req, res) => {
    try {

        const note = await Note.findOne({
            _id: req.params.id,
            user: req.user._id,
        }).populate("subject", "name code");

        if (!note) {
            return res.status(404).json({
                message: "Note not found",
            });
        }

        res.status(200).json(note);

    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};

// @desc    Update Note
// @route   PUT /api/notes/:id
// @access  Private
const updateNote = async (req, res) => {
    try {

        const note = await Note.findOne({
            _id: req.params.id,
            user: req.user._id,
        });

        if (!note) {
            return res.status(404).json({
                message: "Note not found",
            });
        }

        note.title = req.body.title || note.title;
        note.content = req.body.content || note.content;

        const updatedNote = await note.save();

        res.status(200).json(updatedNote);

    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};

// @desc    Delete Note
// @route   DELETE /api/notes/:id
// @access  Private
const deleteNote = async (req, res) => {
    try {

        const note = await Note.findOne({
            _id: req.params.id,
            user: req.user._id,
        });

        if (!note) {
            return res.status(404).json({
                message: "Note not found",
            });
        }

        await note.deleteOne();

        res.status(200).json({
            message: "Note deleted successfully",
        });

    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};

module.exports = {
    createNote,
    getNotesBySubject,
    getNoteById,
    updateNote,
    deleteNote,
};  