const groq = require("../config/groq");
const Subject = require("../models/Subject");
const Note = require("../models/Note");
// @desc    Chat with Gemini AI
// @route   POST /api/ai/chat
// @access  Private
const getSubjectNotes = async (subjectId, userId) => {

    const subject = await Subject.findById(subjectId);

    if (!subject) {
        throw new Error("Subject not found");
    }

    if (subject.user.toString() !== userId.toString()) {
        throw new Error("Unauthorized");
    }

    const notes = await Note.find({ subject: subjectId });

    if (notes.length === 0) {
        throw new Error("No notes found for this subject");
    }

    return notes
        .map(note => `Title: ${note.title}\n\n${note.content}`)
        .join("\n\n");

};
const chatWithAI = async (req, res) => {

    try {

        const { message } = req.body;

        if (!message) {
            return res.status(400).json({
                message: "Message is required",
            });
        }
        const msg = `${message} ... do not ask me any follow ups just`;
        const response = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: [
        {
            role: "user",
            content: msg,
        },
    ],
});

res.status(200).json({
    reply: response.choices[0].message.content,
});
    } catch (error) {

        res.status(500).json({
            message: error.message,
        });

    }

};
const generateSummary = async (req, res) => {

    try {

        const notes = await getSubjectNotes(
            req.params.id,
            req.user.id
        );

        const prompt = `
You are an expert tutor.

Create a detailed, well-structured summary from the following notes.

Instructions:
- Use proper headings.
- Use bullet points wherever possible.
- Explain concepts in simple language.
- Keep the summary concise but complete.

Notes:

${notes}
`;

        const response = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: [
        {
            role: "user",
            content: prompt,
        },
    ],
});

const summary = response.choices[0].message.content;

        res.status(200).json({
            success: true,
            summary
        });

    } catch (error) {

        if (
            error.message === "Subject not found" ||
            error.message === "No notes found for this subject"
        ) {
            return res.status(404).json({
                message: error.message
            });
        }

        if (error.message === "Unauthorized") {
            return res.status(401).json({
                message: error.message
            });
        }

        res.status(500).json({
            message: error.message
        });

    }

};
const generateFlashcards = async (req, res) => {

    try {

        const notes = await getSubjectNotes(req.params.id, req.user.id);

        const prompt = `
Generate flashcards from the notes.

Rules:
- Return ONLY valid JSON.
- No explanations.

Format:

[
  {
    "question": "",
    "answer": ""
  }
]

Notes:

${notes}
`;
        const response = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: [
        {
            role: "user",
            content: prompt,
        },
    ],
});

const text = response.choices[0].message.content
    .replace(/```json/g, "")
    .replace(/```/g, "")
    .trim();

const flashcards = JSON.parse(text);

        res.status(200).json({
            success: true,
            flashcards
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};
const generateQuiz = async (req, res) => {

    try {

        const notes = await getSubjectNotes(req.params.id, req.user.id);

        const prompt = `
Generate 10 multiple-choice questions from the notes below.

Rules:
- Return ONLY valid JSON.
- No explanations.
- Each question must have exactly four options.
- The answer must exactly match one of the options.

Format:

[
  {
    "question": "",
    "options": ["", "", "", ""],
    "answer": ""
  }
]

Notes:

${notes}
`;

        const response = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: [
        {
            role: "user",
            content: prompt,
        },
    ],
});

const text = response.choices[0].message.content
    .replace(/```json/g, "")
    .replace(/```/g, "")
    .trim();

const quiz = JSON.parse(text);

        res.status(200).json({
            success: true,
            quiz
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};
module.exports = {
    chatWithAI,
    generateSummary,
    generateQuiz,
    generateFlashcards
};

