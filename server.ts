import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

// Set high upload limits for user image attachments (Base64 photos)
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ extended: true, limit: "15mb" }));

// Lazy initialize Gemini client to prevent startup crashes if API key is not yet set
let aiClient: GoogleGenAI | null = null;
function getAiClient() {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("GEMINI_API_KEY is not defined in environment variables. CivicFix AI will run in local-mock analyzer mode.");
      return null;
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Local mock classifier fallback for immediate preview responsiveness & safety when key is missing
function localFallbackClassifier(description: string): { criticality: string; category: string; reasoning: string } {
  const desc = description.toLowerCase();
  let category = "Other";
  let criticality = "Medium";
  let reasoning = "";

  // Category determination
  if (desc.includes("pothole") || desc.includes("road") || desc.includes("crack") || desc.includes("pavement") || desc.includes("asphalt")) {
    category = "Road Damage";
    criticality = "Medium";
  } else if (desc.includes("garbage") || desc.includes("trash") || desc.includes("waste") || desc.includes("dump") || desc.includes("litter") || desc.includes("debris")) {
    category = "Garbage";
    criticality = "Low";
  } else if (desc.includes("leak") || desc.includes("pipe") || desc.includes("water") || desc.includes("burst") || desc.includes("flood") || desc.includes("faucet")) {
    category = "Water Leakage";
    criticality = "High";
  } else if (desc.includes("light") || desc.includes("bulb") || desc.includes("dark") || desc.includes("lamp") || desc.includes("streetlight")) {
    category = "Street Light";
    criticality = "Low";
  } else if (desc.includes("safety") || desc.includes("hazard") || desc.includes("danger") || desc.includes("crime") || desc.includes("wire") || desc.includes("broken glass") || desc.includes("fire")) {
    category = "Public Safety";
    criticality = "High";
  }

  // Criticality booster triggers
  if (desc.includes("school") || desc.includes("accident") || desc.includes("hurt") || desc.includes("crash") || desc.includes("injured") || desc.includes("child") || desc.includes("block") || desc.includes("emergency")) {
    criticality = "Critical";
    reasoning = "Assessed as Critical because the issue location is near a high-risk zone (e.g., school, heavy traffic crossing) or notes an active danger of injury.";
  } else {
    reasoning = `Automatically categorized as ${category} with a ${criticality} urgency based on key markers matched in the reporter's description.`;
  }

  return { criticality, category, reasoning };
}

// API endpoint for AI analysis
app.post("/api/analyze-issue", async (req, res) => {
  const { description, imageBase64, imageMimeType } = req.body;

  if (!description || typeof description !== "string") {
    return res.status(400).json({ error: "Description is required and must be a string." });
  }

  const client = getAiClient();
  if (!client) {
    // If no client, use the local smart fallback
    const result = localFallbackClassifier(description);
    return res.json({ ...result, isMock: true });
  }

  try {
    const parts: any[] = [
      {
        text: `Analyze the following public infrastructure issue description and optional image. Determine the criticality and category of the issue.

Return a JSON object conforming strictly to the requested schema.

Allowed values:
- criticality: "Low", "Medium", "High", or "Critical"
- category: "Road Damage", "Garbage", "Water Leakage", "Street Light", "Public Safety", or "Other"

Guideline for criticality:
- "Critical": Active hazards causing accidents, blockages near schools, exposed high-voltage wiring, gushing water mains flooding roadways.
- "High": Significant issues causing disruption or safety concerns but not immediately causing accidents (e.g., major leak, broken traffic light, deep pothole in medium traffic).
- "Medium": Noticeable infrastructure issues that should be addressed (e.g., standard road cracks, dark streetlights, small minor leaks).
- "Low": Minor cosmetic or low-risk complaints (e.g., minor trash accumulation, graffiti, small potholes on low-traffic lanes).

Description provided by citizen:
"${description}"`
      }
    ];

    if (imageBase64 && imageMimeType) {
      // Clean up metadata prefix if present in the base64 string
      const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, "");
      parts.push({
        inlineData: {
          mimeType: imageMimeType,
          data: cleanBase64
        }
      });
    }

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: { parts },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            criticality: {
              type: Type.STRING,
              description: "The calculated criticality: Low, Medium, High, or Critical"
            },
            category: {
              type: Type.STRING,
              description: "The classified category: Road Damage, Garbage, Water Leakage, Street Light, Public Safety, or Other"
            },
            reasoning: {
              type: Type.STRING,
              description: "A short, concise 1-2 sentence justification for the classification."
            }
          },
          required: ["criticality", "category", "reasoning"]
        }
      }
    });

    const textOutput = response.text;
    if (!textOutput) {
      throw new Error("No response text received from Gemini.");
    }

    const parsed = JSON.parse(textOutput.trim());
    return res.json({
      criticality: parsed.criticality || "Medium",
      category: parsed.category || "Other",
      reasoning: parsed.reasoning || "Analyzed by Gemini AI successfully.",
      isMock: false
    });
  } catch (error: any) {
    console.error("Gemini AI API Error:", error);
    // Graceful fallback to prevent user errors blocking form submissions
    const fallback = localFallbackClassifier(description);
    return res.json({
      ...fallback,
      isMock: true,
      errorDetails: error.message || "Failed to call Gemini AI"
    });
  }
});

// Configure Vite or Static Files
async function setupViteOrStatic() {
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
    // Serve index.html for all client routing fallbacks
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Production static server configured.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CivicFix AI backend listening at http://0.0.0.0:${PORT}`);
  });
}

setupViteOrStatic();
