import { deleteMeal, fetchMeals, registerMeal } from "../services/meal-service";

export async function DELETE(request: Request) {
  const body = await request.json();

  return deleteMeal(body.id);
}

export async function GET() {
  return fetchMeals();
}

export async function POST(request: Request) {
  return registerMeal(request);
}

