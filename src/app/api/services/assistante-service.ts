import { prisma } from "@/lib/prisma";
import type { AssistantDTO } from "../dtos/assistant.dto";
import type { UserDTO } from "../dtos/user-dto";
import {
  getNutritionSystemPrompt,
  NutritionProfile,
} from "../util/assistant-prompt";
import { NextResponse } from "next/server";

const models = ["gemini-3.1-flash-lite", "gemini-3.5-flash-lite"];

export async function ConsultAssistant(request: AssistantDTO, user: UserDTO) {
  const userID = user.id;
  const userAuth = await prisma.user.findUnique({
    where: {
      id: userID,
    },
  });

  const nutritionInfo: NutritionProfile = {
    name: userAuth?.name || "Usuário",
    age: userAuth?.dateOfBirth
      ? Math.floor(
          (new Date().getTime() - new Date(userAuth.dateOfBirth).getTime()) /
            (1000 * 60 * 60 * 24 * 365.25),
        )
      : 0,
    weight: userAuth?.weight || 0,
    height: userAuth?.height || 0,
    goal: userAuth?.goal || 0,
    water: userAuth?.watter || 0,
    protein: userAuth?.daily_protein || 0,
    carbs: userAuth?.daily_carbs || 0,
    fat: userAuth?.daily_fat || 0,
  };

  const assistantResponse = getNutritionSystemPrompt(nutritionInfo);

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "GEMINI_API_KEY não configurada no servidor." },
      { status: 503 },
    );
  }

  let response: Response | null = null;

  for (const model of models) {
    try {
      const attempt = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: "POST",
          signal: AbortSignal.timeout(25_000),
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey,
          },
          body: JSON.stringify({
            systemInstruction: {
              parts: [{ text: assistantResponse }],
            },
            contents: [
              {
                role: "user",
                parts: [{ text: request.text }],
              },
            ],
            generationConfig: {
              temperature: 0.7,
              responseMimeType: "application/json",
            },
          }),
        },
      );

      if (attempt.ok) {
        response = attempt;
        break;
      }

      if (![404, 429, 500, 502, 503, 504].includes(attempt.status)) {
        break;
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Erro desconhecido";
      return NextResponse.json(
        { error: "Não foi possível gerar a análise.", detail: errorMessage },
        { status: 502 },
      );
    }
  }

  if (!response) {
    return NextResponse.json(
      { error: "Não foi possível gerar a análise." },
      { status: 502 },
    );
  }

  const payload = await response.json();

  const text = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    return NextResponse.json(
      { error: "A IA não retornou uma análise." },
      { status: 502 },
    );
  }

  const analysis = JSON.parse(text) as Partial<AssistantDTO>;

  return NextResponse.json(analysis, { status: 200 });
}
