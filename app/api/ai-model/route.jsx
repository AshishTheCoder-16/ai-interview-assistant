import { NextResponse } from "next/server";
import OpenAI from "openai";

const QUESTIONS_PROMPT = `
You are an AI interview question generator.
Generate {{type}} interview questions for the role: {{jobTitle}}.
Job Description: {{jobDescription}}.
Duration: {{duration}} minutes.
Return the output strictly in this JSON format:

{
  "interviewQuestions": [
    { "question": "Question text", "type": "Technical" },
    { "question": "Another question", "type": "Behavioral" }
  ]
}
`;

export async function POST(req) {
  try {
    const { jobPosition, jobDescription, duration, type } = await req.json();

    const FINAL_PROMPT = QUESTIONS_PROMPT
      .replace("{{jobTitle}}", jobPosition)
      .replace("{{jobDescription}}", jobDescription)
      .replace("{{duration}}", duration)
      .replace("{{type}}", type);

    const openai = new OpenAI({
      baseURL: "https://openrouter.ai/api/v1",
      apiKey: process.env.OPENROUTER_API_KEY,
    });

    const completion = await openai.chat.completions.create({
      model: "openai/gpt-4o-mini",
      messages: [{ role: "user", content: FINAL_PROMPT }],
      response_format: { type: "json_object" },
    });

    console.log("Full Completion Response:", JSON.stringify(completion, null, 2));

    let content = completion.choices[0]?.message?.content;

    if (!content) {
      throw new Error("No content received from AI.");
    }

    // ✅ Try parsing, but fallback to plain string if invalid JSON
    let parsed;
    try {
      parsed = JSON.parse(content);
    } catch (err) {
      console.warn("Invalid JSON from AI, returning raw content instead.");
      parsed = { raw: content };
    }

    return NextResponse.json(parsed);

  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json(
      { error: error.message || "Something went wrong" },
      { status: 500 }
    );
  }
}
