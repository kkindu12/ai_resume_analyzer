require('dotenv').config();
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { extractTextFromPDF } = require('./parseResume');
const { analyzeResumeWithAI } = require('./analyzeWithAI');

const app = express();
app.use(cors());
app.use(express.json());

const upload = multer({ dest: 'uploads/' });

app.post('/api/upload', upload.single('resume'), async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

        const filePath = path.resolve(req.file.path);
        const text = await extractTextFromPDF(filePath);
        const analysis = await analyzeResumeWithAI(text);
        fs.unlinkSync(filePath); // remove uploaded file

        res.json({ analysis });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
