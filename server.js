const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// تقديم الملفات من مجلد public
app.use(express.static(path.join(__dirname, 'public')));

// مسار ذكي للبحث عن الواجهة
app.get('/', (req, res) => {
    const publicPath = path.join(__dirname, 'public', 'index.html');
    const rootPath = path.join(__dirname, 'index.html');
    
    res.sendFile(publicPath, (err) => {
        if (err) {
            res.sendFile(rootPath, (err2) => {
                if (err2) {
                    res.status(404).send("<h1 dir='rtl' style='text-align:center;margin-top:50px;'>⚠️ خطأ: ملف index.html غير موجود!</h1>");
                }
            });
        }
    });
});

// المسار البرمجي لتوليد الصوت
app.post('/api/generate', async (req, res) => {
    try {
        const { text, voiceId } = req.body;
        const apiKey = process.env.GEMINI_API_KEY;

        if (!apiKey) {
            return res.status(500).json({ error: "المفتاح السري (API Key) غير موجود" });
        }

        const payload = {
            contents: [{ parts: [{ text: text }] }],
            generationConfig: {
                responseModalities: ["AUDIO"],
                speechConfig: { 
                    voiceConfig: { prebuiltVoiceConfig: { voiceName: voiceId } } 
                }
            },
            model: "gemini-2.5-flash-preview-tts"
        };

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            throw new Error(`خطأ من خوادم جوجل: ${response.status}`);
        }

        const data = await response.json();
        res.json(data);

    } catch (error) {
        console.error("Server Error:", error);
        res.status(500).json({ error: error.message });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`السيرفر يعمل بنجاح على المنفذ ${PORT}`);
});