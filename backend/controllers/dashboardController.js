const User = require("../models/User");
const Subject = require("../models/Subject");
const Note = require("../models/Note");

// @desc    Get Dashboard Data
// @route   GET /api/dashboard
// @access  Private
const getDashboard = async (req, res) => {
    try {

        // Logged-in user
        const user = await User.findById(req.user._id).select("name");

        if (!user) {
            return res.status(404).json({
                message: "User not found",
            });
        }

        // Total subjects
        const totalSubjects = await Subject.countDocuments({
            user: req.user._id,
        });

        // Total notes
        const totalNotes = await Note.countDocuments({
            user: req.user._id,
        });

        // Latest 5 notes
        const recentNotes = await Note.find({
            user: req.user._id,
        })
            .sort({ updatedAt: -1 })
            .limit(5)
            .populate("subject", "name");

        // Number of notes in each subject
        const notesPerSubject = await Note.aggregate([
            {
                $match: {
                    user: req.user._id,
                },
            },
            {
                $group: {
                    _id: "$subject",
                    totalNotes: { $sum: 1 },
                },
            },
            {
                $lookup: {
                    from: "subjects",
                    localField: "_id",
                    foreignField: "_id",
                    as: "subject",
                },
            },
            {
                $unwind: "$subject",
            },
            {
                $project: {
                    _id: 0,
                    subjectId: "$subject._id",
                    subjectName: "$subject.name",
                    totalNotes: 1,
                },
            },
        ]);

        res.status(200).json({
            user: {
                name: user.name,
            },
            statistics: {
                totalSubjects,
                totalNotes,
            },
            recentNotes,
            notesPerSubject,
        });

    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};

module.exports = {
    getDashboard,
};