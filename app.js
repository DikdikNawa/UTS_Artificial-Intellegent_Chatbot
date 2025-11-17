const express = require("express");
const fs = require("fs");
const bodyParser = require("body-parser");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.static("public"));

function loadDB() {
    return JSON.parse(fs.readFileSync("data.json"));
}

function saveDB(data) {
    fs.writeFileSync("data.json", JSON.stringify(data, null, 2));
}

function preprocess(text) {
    return text
        .toLowerCase()
        .replace(/[^a-z0-9 ]/g, "") 
        .split(" ");
}

// Cosine Similarity
function cosineSimilarity(a, b) {
    let intersection = a.filter(word => b.includes(word)).length;
    let magnitude = Math.sqrt(a.length * b.length);
    return magnitude === 0 ? 0 : intersection / magnitude;
}

app.post("/ask", (req, res) => {
    const question = req.body.question;
    const db = loadDB();

    const inputTokens = preprocess(question);

    let bestAnswer = "Maaf, saya belum tahu jawaban pertanyaan itu.";
    let bestScore = 0;

    db.forEach(item => {
        let qTokens = preprocess(item.question);
        let score = cosineSimilarity(inputTokens, qTokens);

        if (score > bestScore) {
            bestScore = score;
            bestAnswer = item.answer;
        }
    });

    // Jika similarity terlalu rendah, tidak dianggap cocok
    if (bestScore < 0.2) {
        return res.json({
            answer: "Maaf, saya belum mengetahui jawaban pertanyaan itu.",
            needLearning: true
        });
    }

    res.json({ answer: bestAnswer, needLearning: false });
});

app.post("/learn", (req, res) => {
    const { question, answer } = req.body;
    const db = loadDB();

    db.push({ question, answer });
    saveDB(db);

    res.json({ status: "success", message: "Data baru berhasil disimpan!" });
});

app.listen(3000, () => {
    console.log("Chatbot berjalan di http://localhost:3000");
});
