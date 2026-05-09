 const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();

// إعدادات الحماية والبيانات
app.use(cors());
app.use(express.json());

// ربط مجلد الواجهة (public) ليتم عرضه للمستخدم
app.use(express.static(path.join(__dirname, 'public')));

// المطبخ السري: مسار توليد الصوت
app.post('/api/generate', async (req, res) => {
    try {
        const { text, voiceId } = req.body;
        const apiKey = process.env.GEMINI_API_KEY;

        if (!apiKey) {
            return res.status(500).json({ error: "المفتاح السري مفقود في إعدادات الخادم (Render)." });
        }

        const payload = {
            contents: [{ parts: [{ text: text }] }],
            generationConfig: {
                responseModalities: ["AUDIO"],
                speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voiceId } } }
            },
            model: "gemini-2.5-flash-preview-tts"
        };

        // الاتصال بخوادم جوجل
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const errBody = await response.text();
            throw new Error(`خطأ من جوجل: ${response.status} - ${errBody}`);
        }

        const data = await response.json();
        res.json(data);

    } catch (error) {
        console.error("Server Error:", error);
        res.status(500).json({ error: error.message });
    }
});

// تشغيل السيرفر
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 السيرفر يعمل بنجاح على المنفذ ${PORT}`);
});