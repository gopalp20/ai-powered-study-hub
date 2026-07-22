const Subject = require("../models/Subject");
const Note = require("../models/Note");
const createSubject = async (req, res) => {
  try {
    const { name, code, semester, credits, color, description } = req.body;

    // Validation
    if (!name || !semester) {
      return res.status(400).json({
        success: false,
        message: "Subject name and semester are required",
      });
    }

    // Check if subject already exists for this user
    const existingSubject = await Subject.findOne({
      user: req.user.id,
      $or: [
        { name: name.trim() },
        { code: code ? code.toUpperCase() : code },
      ],
    });

    if (existingSubject) {
      return res.status(400).json({
        success: false,
        message: "Subject with the same name or code already exists.",
      });
    }

    // Create Subject
    const subject = await Subject.create({
      user: req.user.id,
      name,
      code,
      semester,
      credits,
      color,
      description,
    });

    res.status(201).json({
      success: true,
      message: "Subject created successfully",
      subject,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
// Get All Subjects
const getSubjects = async (req, res) => {
  try {
    const subjects = await Subject.find({
      user: req.user.id,
    }).sort({ semester: 1, name: 1 });

    res.status(200).json({
      success: true,
      count: subjects.length,
      subjects,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Single Subject
const getSubjectById = async (req, res) => {
  try {
    const subject = await Subject.findById(req.params.id);

    if (!subject) {
      return res.status(404).json({
        success: false,
        message: "Subject not found",
      });
    }

    if (subject.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Not authorized",
      });
    }

    res.status(200).json({
      success: true,
      subject,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update Subject
const updateSubject = async (req, res) => {
  try {
    const subject = await Subject.findById(req.params.id);

    if (!subject) {
      return res.status(404).json({
        success: false,
        message: "Subject not found",
      });
    }

    if (subject.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Not authorized",
      });
    }

    const updatedSubject = await Subject.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    res.status(200).json({
      success: true,
      message: "Subject updated successfully",
      subject: updatedSubject,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete Subject
const deleteSubject = async (req, res) => {
  try {
    const subject = await Subject.findById(req.params.id);

    if (!subject) {
      return res.status(404).json({
        success: false,
        message: "Subject not found",
      });
    }

    if (subject.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Not authorized",
      });
    }
    await Note.deleteMany({
      subject: subject._id,
      user: req.user.id,
    });
    await subject.deleteOne();

    res.status(200).json({
      success: true,
      message: "Subject deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
module.exports = {
  createSubject,
  getSubjects,
  getSubjectById,
  updateSubject,
  deleteSubject,
};