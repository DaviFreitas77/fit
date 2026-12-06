import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import { calculateDailyNutritionTargets } from "@/lib/nutrition";
import { prisma } from "@/lib/prisma";
import type { MealAnalysisDTO } from "../dtos/analyze-meal-dto";
import type { ProfileDTO } from "../dtos/user-dto";

type ProfileSource = {
  name: string;
  age: number | null;
  weight: number | null;
  height: number | null;
  gender: string | null;
  activity: number | null;
  goal: number | null;
  watter: number | null;
};

type CompleteProfileSource = Omit<
  ProfileSource,
  "age" | "weight" | "height" | "gender" | "activity" | "goal"
> & {
  age: number;
  weight: number;
  height: number;
  gender: "male" | "female";
  activity: number;
  goal: number;
};

function isCompleteNutritionProfile(
  profile: ProfileSource,
): profile is CompleteProfileSource {
  return (
    typeof profile.age === "number" &&
    Number.isFinite(profile.age) &&
    typeof profile.weight === "number" &&
    Number.isFinite(profile.weight) &&
    typeof profile.height === "number" &&
    Number.isFinite(profile.height) &&
    (profile.gender === "male" || profile.gender === "female") &&
    typeof profile.activity === "number" &&
    Number.isFinite(profile.activity) &&
    typeof profile.goal === "number" &&
    Number.isFinite(profile.goal)
  );
}

export async function getAppProfile() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return Response.json({ error: "Usuário não autenticado" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      name: true,
      age: true,
      weight: true,
      height: true,
      gender: true,
      activity: true,
      goal: true,
      watter: true,
    },
  });

  if (!user) {
    return Response.json({ error: "Usuário não encontrado" }, { status: 404 });
  }

  if (
    user.age === null ||
    user.weight === null ||
    user.height === null ||
    (user.gender !== "male" && user.gender !== "female") ||
    user.activity === null ||
    user.goal === null
  ) {
    return Response.json({ profile: null, weight: user.weight });
  }

  return Response.json({
    weight: user.weight,
    profile: {
      name: user.name,
      age: user.age,
      weight: user.weight,
      height: user.height,
      sex: user.gender,
      activity: user.activity,
      goal: user.goal,
      watter: user.watter,
    },
  });
}

export async function syncApp(request: Request) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  const body = await request.json();

  const profile: ProfileDTO = {
    name: body.profile.name,
    age: body.profile.age,
    weight: body.profile.weight,
    height: body.profile.height,
    gender: body.profile.sex,
    activity: body.profile.activity,
    goal: body.profile.goal,
    watter: body.profile.watter,
  };

  const incomingMeals = (body.meals ?? []) as MealAnalysisDTO[];
  const shouldUpdateProfile = body.updateProfile === true;
  const profileConfigured = body.profileConfigured === true;
  const meals = incomingMeals.map((meal) => ({
    id: meal.id ?? crypto.randomUUID(),
    name: meal.name,
    calories: Math.round(meal.calories),
    protein: Math.round(meal.protein),
    carbs: Math.round(meal.carbs),
    fat: Math.round(meal.fat),
    category: meal.category,
    time: meal.time,
    createdAt: meal.createdAt ?? "",
    foods: meal.foods ?? [],
  }));

  if (!session) {
    return Response.json({ error: "Usuário não autenticado" }, { status: 401 });
  }

  try {
    const user = await prisma.user.findUnique({
      where: {
        id: session.user.id,
      },
    });

    if (!user) {
      return Response.json(
        { error: "Usuário não encontrado" },
        { status: 404 },
      );
    }

    const hasCompleteProfile =
      user.age !== null &&
      user.weight !== null &&
      user.height !== null &&
      (user.gender === "male" || user.gender === "female") &&
      user.activity !== null &&
      user.goal !== null;
    const shouldSaveProfile =
      shouldUpdateProfile || (!hasCompleteProfile && profileConfigured);

    const profileSource: ProfileSource = shouldSaveProfile
      ? {
          name: profile.name,
          age: profile.age,
          weight: profile.weight,
          height: profile.height,
          gender: profile.gender,
          activity: profile.activity,
          goal: profile.goal,
          watter: profile.watter,
        }
      : user;
    const completeProfile = isCompleteNutritionProfile(profileSource)
      ? profileSource
      : null;
    const nutritionTargets = completeProfile
      ? calculateDailyNutritionTargets({
          name: completeProfile.name,
          sex: completeProfile.gender,
          age: completeProfile.age,
          weight: completeProfile.weight,
          height: completeProfile.height,
          activity: completeProfile.activity,
          goal: completeProfile.goal,
          watter:
            completeProfile.watter ??
            Math.round(completeProfile.weight * 35),
        })
      : null;

    if (shouldSaveProfile || nutritionTargets) {
      await prisma.user.update({
        where: {
          id: session.user.id,
        },
        data: {
          ...(shouldSaveProfile
            ? {
                name: profile.name,
                age: profile.age,
                weight: profile.weight,
                height: profile.height,
                gender: profile.gender,
                activity: profile.activity,
                goal: profile.goal,
                watter: profile.watter,
              }
            : {}),
          ...(nutritionTargets
            ? {
                daily_energy_expenditure: nutritionTargets.maintenance,
                daily_protein: nutritionTargets.macroTargets.protein,
                daily_carbs: nutritionTargets.macroTargets.carbs,
                daily_fat: nutritionTargets.macroTargets.fat,
              }
            : {}),
        },
      });
    }

    let mealsChanged = false;
    if (meals.length > 0) {
      const existingMeals = await prisma.nutritionAnalyses.findMany({
        where: {
          fkUser: session.user.id,
          id: { in: meals.map((meal) => meal.id) },
        },
        select: { id: true },
      });
      const existingIds = new Set(existingMeals.map((meal) => meal.id));
      const mealsToInsert = meals.filter((meal) => !existingIds.has(meal.id));

      if (mealsToInsert.length > 0) {
        await prisma.$transaction(async (tx) => {
          for (const meal of mealsToInsert) {
            await tx.nutritionAnalyses.create({
              data: {
                id: meal.id,
                name: meal.name,
                calories: meal.calories,
                protein: meal.protein,
                carbs: meal.carbs,
                fat: meal.fat,
                category: meal.category,
                time: meal.time,
                createdAt: meal.createdAt,
                fkUser: session.user.id,
                foods: {
                  create: meal.foods.map((food) => ({
                    name: food.name,
                    calories: Math.round(food.calories),
                  })),
                },
              },
            });
          }
        });
        mealsChanged = true;
      }
    }

    let savedProfile: ProfileDTO | null = null;
    if (completeProfile) {
      savedProfile = {
        name: completeProfile.name,
        age: completeProfile.age,
        weight: completeProfile.weight,
        height: completeProfile.height,
        gender: completeProfile.gender,
        activity: completeProfile.activity,
        goal: completeProfile.goal,
        watter:
          completeProfile.watter ?? Math.round(completeProfile.weight * 35),
      };
    }

    return Response.json(
      {
        message: "Dados sincronizados com sucesso",
        profile: savedProfile
          ? {
              name: savedProfile.name,
              age: savedProfile.age,
              weight: savedProfile.weight,
              height: savedProfile.height,
              sex: savedProfile.gender,
              activity: savedProfile.activity,
              goal: savedProfile.goal,
              watter: savedProfile.watter,
            }
          : null,
        weight: profileSource.weight,
        mealsChanged,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("ERRO NO SYNC:", error);

    throw error;
  }
}
