import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import type { AssistantDTO } from "../dtos/assistant.dto";
import { ConsultAssistant } from "../services/assistante-service";

export async function POST(request: Request) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return new Response("Unauthorized", { status: 401 });
  }

  const body = await request.json();

  const assistantDTO = body as AssistantDTO;

  if (!assistantDTO || !assistantDTO.text) {
    return new Response("Invalid request body", { status: 400 });
  }
  return ConsultAssistant(assistantDTO, session.user);
}
