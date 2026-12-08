"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  useEffect,
  useMemo,
  useState,
} from "react";
import type { FormEvent } from "react";
import {
  dateFromStored,
  dateKey,
  type DayData,
  type Meal,
  type MealDraft,
} from "@/lib/nutrition";
import { useUser } from "./userHook";

export type RegisteredMeal = Meal & {
  fkUser: string;
  createdAt: string;
};

const emptyMealDraft: MealDraft = {
  name: "",
  calories: "",
  protein: "",
  carbs: "",
  fat: "",
  foods: [],
};

async function fetchMeals(): Promise<RegisteredMeal[]> {
  const response = await fetch("/api/meal", { cache: "no-store" });
  if (!response.ok) {
    const result = await response.json().catch(() => null);
    throw new Error(result?.error || "Não foi possível carregar as refeições.");
  }

  return response.json();
}

export function mealsQueryKey(userId?: string) {
  return ["meals", userId] as const;
}

export function useMeals(selectedDate: string) {
  const { user, isPending, isAuthenticated } = useUser();
  const queryClient = useQueryClient();
  const [days, setDays] = useState<DayData>({});
  const [loaded, setLoaded] = useState(false);
  const [mealOpen, setMealOpen] = useState(false);
  const [mealDescription, setMealDescription] = useState("");
  const [mealDraft, setMealDraft] = useState<MealDraft>(emptyMealDraft);
  const [analyzingMeal, setAnalyzingMeal] = useState(false);
  const [savingMeal, setSavingMeal] = useState(false);
  const [mealError, setMealError] = useState("");

  useEffect(() => {
    queueMicrotask(() => {
      const savedDays = localStorage.getItem("nutrition-days");
      if (savedDays) {
        const parsedDays = JSON.parse(savedDays) as DayData;
        const normalizedDays = Object.fromEntries(
          Object.entries(parsedDays).map(([date, meals]) => [
            date,
            meals.map((meal) => ({ ...meal })),
          ]),
        ) as DayData;
        setDays(normalizedDays);
      }
      setLoaded(true);
    });
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem("nutrition-days", JSON.stringify(days));
  }, [days, loaded]);

  const query = useQuery({
    queryKey: mealsQueryKey(user?.id),
    queryFn: fetchMeals,
    enabled: !isPending && Boolean(user),
  });

  const registeredMeals = query.data ?? [];
  
  const allMeals = useMemo(() => Object.values(days).flat(), [days]);
  
  const meals = useMemo(() => {
    if (!selectedDate || isPending) return [];
    if (isAuthenticated) {
      return registeredMeals.filter(
        (meal) => dateKey(dateFromStored(meal.createdAt)) === selectedDate,
      );
    }
    return days[selectedDate] ?? [];
  }, [days, isAuthenticated, isPending, registeredMeals, selectedDate]);

  const totals = useMemo(
    () =>
      meals.reduce(
        (sum, meal) => ({
          calories: sum.calories + meal.calories,
          protein: sum.protein + meal.protein,
          carbs: sum.carbs + meal.carbs,
          fat: sum.fat + meal.fat,
        }),
        { calories: 0, protein: 0, carbs: 0, fat: 0 },
      ),
    [meals],
  );

  async function addMeal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = new FormData(event.currentTarget);
    const now = new Date();
    const time = now.toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    const meal: Meal = {
      id: crypto.randomUUID(),
      name: String(form.get("name")).trim(),
      category: form.get("category") as Meal["category"],
      calories: Number(form.get("calories")),
      protein: Number(form.get("protein") || 0),
      carbs: Number(form.get("carbs") || 0),
      fat: Number(form.get("fat") || 0),
      createdAt: `${selectedDate}T${time}:00`,
      time,
      foods: mealDraft.foods,
    };

    setMealError("");
    if (isAuthenticated) {
      setSavingMeal(true);
      try {
        const response = await fetch("/api/register-meal", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: meal.id,
            name: meal.name,
            calories: meal.calories,
            protein: meal.protein,
            carbs: meal.carbs,
            fat: meal.fat,
            category: meal.category,
            time: meal.time,
            createdAt: meal.createdAt,
            foods: meal.foods,
          }),
        });

        if (!response.ok) {
          const data = await response.json();
          setMealError(data.error || "Não foi possível registrar a refeição.");
          return;
        }

        await queryClient.invalidateQueries({
          queryKey: mealsQueryKey(user?.id),
          exact: true,
        });
      } catch (error) {
        console.error("Error registering meal:", error);
        setMealError("Erro ao registrar a refeição.");
        return;
      } finally {
        setSavingMeal(false);
      }
    }

    setDays((current) => ({
      ...current,
      [selectedDate]: [meal, ...(current[selectedDate] ?? [])],
    }));
    setMealDescription("");
    setMealDraft(emptyMealDraft);
    setMealOpen(false);
  }

  async function removeMeal(id: string) {
    setDays((current) => ({
      ...current,
      [selectedDate]: (current[selectedDate] ?? []).filter(
        (meal) => meal.id !== id,
      ),
    }));

    if (isAuthenticated) {
      await deleteMeal(id);
      await queryClient.invalidateQueries({
        queryKey: mealsQueryKey(user?.id),
        exact: true,
      });
    }
  }

  async function analyzeMeal() {
    if (!mealDescription.trim()) {
      setMealError("Escreva o que você comeu.");
      return;
    }
    setAnalyzingMeal(true);
    setMealError("");
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 20_000);
    try {
      const response = await fetch("/api/meal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          description: mealDescription,
          hour: new Date().getHours(),
        }),
        signal: controller.signal,
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.error || "Não foi possível analisar a refeição.");
      setMealDraft({
        name: data.name,
        calories: String(data.calories),
        protein: String(data.protein),
        carbs: String(data.carbs),
        fat: String(data.fat),
        foods: Array.isArray(data.foods) ? data.foods : [],
      });
    } catch (error) {
      setMealError(
        error instanceof DOMException && error.name === "AbortError"
          ? "A análise demorou demais. Tente novamente."
          : error instanceof Error
            ? error.message
            : "Erro ao analisar a refeição.",
      );
    } finally {
      window.clearTimeout(timeout);
      setAnalyzingMeal(false);
    }
  }

  return {
    loaded,
    mealsLoading: isPending || (isAuthenticated && query.isLoading),
    registeredMeals,
    allMeals,
    meals,
    totals,
    mealOpen,
    setMealOpen,
    mealDescription,
    setMealDescription,
    mealDraft,
    setMealDraft,
    analyzingMeal,
    savingMeal,
    mealError,
    addMeal,
    removeMeal,
    analyzeMeal,
  };
}


export async function deleteMeal(mealId: string): Promise<void> {
  const response = await fetch("/api/meal", {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ id: mealId }),
  });

  if (!response.ok) {
    const result = await response.json().catch(() => null);
    throw new Error(result?.error || "Não foi possível deletar a refeição.");
  }
}


