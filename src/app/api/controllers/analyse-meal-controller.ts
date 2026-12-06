import { analyseMeal } from "../services/meal-service";

export async function POST(request: Request) {
  return analyseMeal(request);
}

