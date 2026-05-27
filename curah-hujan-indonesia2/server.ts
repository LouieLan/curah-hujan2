import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import "dotenv/config";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware
  app.use(express.json());

  // Initialize Gemini AI securely
  const geminiApiKey = process.env.GEMINI_API_KEY;
  let ai: GoogleGenAI | null = null;
  if (geminiApiKey) {
    ai = new GoogleGenAI({
      apiKey: geminiApiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }

  // API endpoints
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", geminiEnabled: !!geminiApiKey });
  });

  // AI Chat and Analysis endpoint (Agriculture, climate, rain queries)
  app.post("/api/gemini/analyze", async (req, res) => {
    const { prompt, province, month } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: "Kolom prompt/pertanyaan harus diisi." });
    }

    if (!ai) {
      return res.status(503).json({ 
        error: "Kunci API Gemini tidak dikonfigurasi. Anda bisa menambahkannya di tab Secrets di AI Studio." 
      });
    }

    try {
      let context = "Anda adalah Asisten Pakar Curah Hujan & Agroklimatologi Indonesia.\n";
      context += "Bantu pengguna memahami tentang curah hujan, pola cuaca, dan pengaruhnya terhadap pertanian, perkebunan, mitigasi bencana, atau kehidupan sehari-hari di Indonesia.\n";
      
      if (province) {
        context += `Wilayah fokus pengguna: Provinsi ${province}.\n`;
      }
      if (month) {
        context += `Bulan fokus pengguna: ${month}.\n`;
      }

      context += "Jawablah dalam Bahasa Indonesia yang profesional, ramah, dan mudah dipahami. Gunakan format Markdown yang rapi untuk jawaban Anda.";

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: context,
          temperature: 0.7,
        },
      });

      const text = response.text || "Tidak ada jawaban dari AI.";
      res.json({ answer: text });
    } catch (e: any) {
      console.error("Gemini Error:", e);
      res.status(500).json({ error: `Gagal memproses dengan AI: ${e.message || e}` });
    }
  });

  // Vite middleware for rendering react assets
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    // Serve index.html for SPA router fallbacks
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server up and running on http://localhost:${PORT}`);
  });
}

// Global error handling to prevent server crashes
process.on("unhandledRejection", (err) => {
  console.error("Unhandled Rejection:", err);
});
process.on("uncaughtException", (err) => {
  console.error("Uncaught Exception Error:", err);
});

startServer();
