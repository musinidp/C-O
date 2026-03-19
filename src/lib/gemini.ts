import { GoogleGenAI, Type } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;

export interface ExtractionResult {
  date: string;
  section: string;
  restrictions: Array<{
    from_km: string;
    to_km: string;
    speed: number;
    gradient: string;
  }>;
}

export async function extractRailwayData(
  cautionOrderFile: File,
  gradientChartFile: File
): Promise<ExtractionResult> {
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not set");
  }

  const ai = new GoogleGenAI({ apiKey });

  const cautionOrderBase64 = await fileToBase64(cautionOrderFile);
  const gradientChartBase64 = await fileToBase64(gradientChartFile);

  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: [
      {
        parts: [
          {
            inlineData: {
              data: cautionOrderBase64,
              mimeType: "application/pdf",
            },
          },
          {
            inlineData: {
              data: gradientChartBase64,
              mimeType: "application/pdf",
            },
          },
          {
            text: "Analyze the uploaded Caution Order. Extract the Train Date, Section, and all rows from the table including KM From, KM To, and Speed Limit. Format the output as a JSON object. Then, look at the Gradient Chart PDF and find the gradients for those specific KMs.",
          },
        ],
      },
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          date: { type: Type.STRING, description: "The train date extracted from the caution order." },
          section: { type: Type.STRING, description: "The section extracted from the caution order." },
          restrictions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                from_km: { type: Type.STRING, description: "The starting KM for the restriction." },
                to_km: { type: Type.STRING, description: "The ending KM for the restriction." },
                speed: { type: Type.NUMBER, description: "The speed limit in KM/H." },
                gradient: { type: Type.STRING, description: "The gradient for this specific KM range from the gradient chart." },
              },
              required: ["from_km", "to_km", "speed", "gradient"],
            },
          },
        },
        required: ["date", "section", "restrictions"],
      },
    },
  });

  if (!response.text) {
    throw new Error("No response from Gemini");
  }

  return JSON.parse(response.text) as ExtractionResult;
}

async function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const base64 = (reader.result as string).split(",")[1];
      resolve(base64);
    };
    reader.onerror = (error) => reject(error);
  });
}
