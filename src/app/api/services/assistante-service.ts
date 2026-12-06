
import { prisma } from "@/lib/prisma";
import type { AssistantDTO } from "../dtos/assistant.dto";
import type { UserDTO } from "../dtos/user-dto";

export async function ConsultAssistant(request: AssistantDTO, user: UserDTO) {
  const userID = user.id;
  const userAuth = await prisma.user.findUnique({
    where: {
      id: userID,
    },
  });
  console.log("User Auth:", userAuth);

//   const macroTargets ={
//     protein: userAuth?.weight ? Math.round(userAuth.weight * 2) : null,
//     carbs: userAuth?.activity ? Math.round(userAuth.activity * 3) : null,
//     fat: userAuth?.activity ? Math.round(userAuth.activity * 1) : null,
//   }

//   const nutritionInfo = {
//     name: userAuth?.name,
//     age:userAuth?.dateOfBirth ? new Date().getFullYear() - userAuth.dateOfBirth.getFullYear() : null,
//     weight: userAuth?.weight,
//     height: userAuth?.height,
//     goal: userAuth?.goal,

//     targetCalories: userAuth?.targetCalories,
//     water: userAuth?.water,
//     consumedCalories: userAuth?.consumedCalories,
//     protein: userAuth?.protein,
//     carbs: userAuth?.carbs,
//     fat: userAuth?.fat,
//   };
// type NutritionProfile = {
//   name: string;
//   age: number;
//   weight: number;
//   height: number;
//   goal: number;
//   targetCalories: number;
//   water: number;
//   consumedCalories: number;
//   protein: number;
//   carbs: number;
//   fat: number;
// };



//   const assistantResponse = getNutritionSystemPrompt()
  return new Response("Assistant consulted successfully", { status: 200 });
}
