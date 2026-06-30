import express from "express";
import path from "path";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

// Load environment variables
dotenv.config();

// Lazy initialization of Gemini Client to prevent crash on startup if key is missing
let aiClient: GoogleGenAI | null = null;
function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required but missing.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Setup standard CORS middleware
  // You can customize allowed origins here for production
  app.use(cors({
    origin: "*", // Adjust to specific origin in production if needed
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
  }));

  // JSON and UrlEncoded parsers for incoming body payloads up to 10MB (to support base64 images)
  app.use(express.json({ limit: "10mb" }));
  app.use(express.urlencoded({ limit: "10mb", extended: true }));

  // --- API ROUTE ENDPOINTS ---

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({ ok: true, status: "healthy", timestamp: new Date().toISOString() });
  });

  // 1. Vision Agent Endpoint
  app.post("/api/analyze-image", async (req, res) => {
    try {
      const { imageBase64, mimeType, userDescription } = req.body;
      if (!imageBase64) {
        return res.status(400).json({ error: "Missing imageBase64 data in request body." });
      }

      const ai = getAiClient();
      const imagePart = {
        inlineData: {
          mimeType: mimeType || "image/jpeg",
          data: imageBase64,
        },
      };
      const textPart = {
        text: `Analyze this image of a community/civic issue.${userDescription ? ` User description: ${userDescription}.` : ''} Return ONLY valid JSON with this exact structure:
{
  "issue_type": "one of: Pothole, Broken Streetlight, Water Leakage, Garbage Overflow, Damaged Footpath, Other",
  "severity_score": <number 1-10>,
  "description": "<one sentence describing the issue>",
  "priority": "one of: Low, Medium, High, Critical",
  "confidence": <number 0-100>,
  "suggested_action": "<brief recommended action for authorities>"
}`
      };

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: { parts: [imagePart, textPart] },
        config: {
          temperature: 0.1,
          responseMimeType: "application/json"
        }
      });

      const textResult = response.text;
      if (!textResult) {
        throw new Error("Empty response returned from Gemini API");
      }

      const parsed = JSON.parse(textResult.trim());
      return res.json(parsed);
    } catch (error: any) {
      console.error("Error in /api/analyze-image:", error.message || error);
      return res.status(500).json({ error: "AI service temporarily unavailable. Please try again." });
    }
  });

  // 2. Validation Agent Endpoint
  app.post("/api/validate-issue", async (req, res) => {
    try {
      const { issueData } = req.body;
      if (!issueData) {
        return res.status(400).json({ error: "Missing issueData in request body." });
      }

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `You are a civic issue validation agent. Given this classified issue, determine if it is a genuine public infrastructure problem that authorities should address.
Issue data: ${JSON.stringify(issueData)}

Return ONLY valid JSON with this exact structure:
{
  "is_valid": <boolean>,
  "confidence": <number 0-100>,
  "reason": "<reasoning explaining why it is or is not a valid public infrastructure hazard>",
  "rejected_reason": "<brief description of spam/invalid category if is_valid is false, otherwise null>"
}`,
        config: {
          temperature: 0.1,
          responseMimeType: "application/json"
        }
      });

      const textResult = response.text;
      if (!textResult) {
        throw new Error("Empty response returned from Gemini API");
      }

      const parsed = JSON.parse(textResult.trim());
      return res.json(parsed);
    } catch (error: any) {
      console.error("Error in /api/validate-issue:", error.message || error);
      return res.status(500).json({ error: "AI service temporarily unavailable. Please try again." });
    }
  });

  // 3. Geo-Cluster Agent Endpoint
  app.post("/api/geo-cluster", async (req, res) => {
    try {
      const { issueData, existingReports } = req.body;
      if (!issueData) {
        return res.status(400).json({ error: "Missing issueData in request body." });
      }

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `You are a geo-clustering agent for civic issues. Given a new issue and existing reports in the area, determine if this is a repeat/cluster problem.
New issue: ${JSON.stringify(issueData)}
Existing reports: ${JSON.stringify(existingReports || [])}

Return ONLY valid JSON with this exact structure:
{
  "is_cluster": <boolean>,
  "cluster_size": <number of related issues in the cluster, including this one>,
  "cluster_type": "<type of cluster, e.g., 'Localized Hazard', 'Regional Malfunction', or 'None'>",
  "escalation_needed": <boolean, set to true if cluster_size >= 3 or severity is very high>,
  "cluster_message": "<alert message describing the duplicate cluster problem in detail>"
}`,
        config: {
          temperature: 0.1,
          responseMimeType: "application/json"
        }
      });

      const textResult = response.text;
      if (!textResult) {
        throw new Error("Empty response returned from Gemini API");
      }

      const parsed = JSON.parse(textResult.trim());
      return res.json(parsed);
    } catch (error: any) {
      console.error("Error in /api/geo-cluster:", error.message || error);
      return res.status(500).json({ error: "AI service temporarily unavailable. Please try again." });
    }
  });

  // 4. Priority Scoring Agent Endpoint
  app.post("/api/score-priority", async (req, res) => {
    try {
      const { issueData, validationData, clusterData } = req.body;
      if (!issueData) {
        return res.status(400).json({ error: "Missing issueData in request body." });
      }

      const previousOutputs = {
        vision: issueData,
        validation: validationData,
        cluster: clusterData
      };

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `You are a priority scoring agent. Calculate a final urgency score for this civic issue using: severity, cluster size, issue type danger level, and time sensitivity.
Data: ${JSON.stringify(previousOutputs)}

Return ONLY valid JSON with this exact structure:
{
  "urgency_score": <number 1 to 100>,
  "urgency_label": "one of: Low, Medium, High, Critical",
  "estimated_fix_days": <number representing repair ETA>,
  "score_breakdown": {
    "severity_weight": <number representing severity impact 0-30>,
    "cluster_weight": <number representing cluster impact 0-20>,
    "danger_weight": <number representing inherent hazard danger 0-30>,
    "time_weight": <number representing public exposure weight 0-20>
  }
}`,
        config: {
          temperature: 0.1,
          responseMimeType: "application/json"
        }
      });

      const textResult = response.text;
      if (!textResult) {
        throw new Error("Empty response returned from Gemini API");
      }

      const parsed = JSON.parse(textResult.trim());
      return res.json(parsed);
    } catch (error: any) {
      console.error("Error in /api/score-priority:", error.message || error);
      return res.status(500).json({ error: "AI service temporarily unavailable. Please try again." });
    }
  });

  // 5. Report Generator Agent Endpoint
  app.post("/api/generate-report", async (req, res) => {
    try {
      const { allData } = req.body;
      if (!allData) {
        return res.status(400).json({ error: "Missing allData in request body." });
      }

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `You are a civic report writing agent. Generate a formal, concise report for local authorities based on this issue data.
Data: ${JSON.stringify(allData)}

Return ONLY valid JSON with this exact structure:
{
  "report_title": "<formal title, e.g., 'URGENT: Hazardous Road Debris / Pothole on Pine Street'>",
  "formal_description": "<concise but fully formal paragraph detailing observations, municipal impacts, and safety risks>",
  "recommended_action": "<detailed, actionable recommended instructions for maintenance crews>",
  "escalation_level": "<one of: Routine, Priority Dispatch, Emergency Intervention>",
  "report_id": "<generate a random unique 8-character alphanumeric ID, e.g., 'CV849B2A'>"
}`,
        config: {
          temperature: 0.1,
          responseMimeType: "application/json"
        }
      });

      const textResult = response.text;
      if (!textResult) {
        throw new Error("Empty response returned from Gemini API");
      }

      const parsed = JSON.parse(textResult.trim());
      return res.json(parsed);
    } catch (error: any) {
      console.error("Error in /api/generate-report:", error.message || error);
      return res.status(500).json({ error: "AI service temporarily unavailable. Please try again." });
    }
  });

  // --- VITE DEV MIDDLEWARE AND STATIC PRODUCTION HOSTING ---

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development server middleware loaded.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving static files from /dist in production mode.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running securely on http://localhost:${PORT}`);
  });
}

startServer();
