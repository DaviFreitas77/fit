"use client";

import { Dashboard } from "@/components/Dashboard";
import { MealModal } from "@/components/meal/MealModal";
import { Onboarding } from "@/components/Onboarding";
import { ProfileModal } from "@/components/profile/ProfileModal";

import { useMeals } from "@/hooks/useMeals";
import { useNutritionApp } from "@/hooks/useNutritionApp";
import { syncUser, useUser } from "@/hooks/userHook";
import { dateFromStored, dateKey } from "@/lib/nutrition";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";

export default function Home() {
  const { user, isPending, isAuthenticated } = useUser();
  const [remaningCalories, setRemainingCalories] = useState(0);
  const queryClient = useQueryClient();
  const app = useNutritionApp();

  const { data: meals, isLoading: mealsLoading } = useMeals();

  
  const {
    allMeals,
    finishProfileSave,
    loaded,
    profile,
    profileConfigured,
    profileSaving,
    profileHydrated,
    profileLoadError,
    retryProfileLoad,
  } = app;
  

  const visibleMeals = isPending
    ? []
    : isAuthenticated
      ? (meals ?? []).filter(
          (meal) =>
            dateKey(dateFromStored(meal.createdAt)) === app.selectedDate,
        )
      : app.meals;

  const visibleTotals = visibleMeals.reduce(
    (totals, meal) => ({
      calories: totals.calories + meal.calories,
      protein: totals.protein + meal.protein,
      carbs: totals.carbs + meal.carbs,
      fat: totals.fat + meal.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 },
  );

  useEffect(() => {
    setRemainingCalories(app.target - visibleTotals.calories);
  }, [app.target, visibleTotals.calories]);

  const daysWithMoreThanTwoMeals: typeof app.weekDays = [];

  for (const day of app.weekDays) {
    let mealCount = 0;

    for (const meal of meals ?? []) {
      if (dateKey(dateFromStored(meal.createdAt)) === day.key) {
        mealCount++;
      }
    }

    if (mealCount >= 2) {
      daysWithMoreThanTwoMeals.push(day);
    }
  }

  let calories = 0;
  for (const day of daysWithMoreThanTwoMeals) {
    for (const meal of meals ?? []) {
      if (dateKey(dateFromStored(meal.createdAt)) === day.key) {
        calories += meal.calories;
      }
    }
  }

  const daysCount = daysWithMoreThanTwoMeals.length;
  const totalDifference =
    (app.target - app.profile.goal) * daysCount - calories;

  useEffect(() => {
    if (
      isPending ||
      !isAuthenticated ||
      !loaded ||
      !profileConfigured ||
      !profileHydrated
    ) {
      return;
    }

    const syncApp = async () => {
      try {
        const result = await syncUser(profile, allMeals, profileSaving);
        if (result && user?.id) {
          await queryClient.invalidateQueries({
            queryKey: ["meals", user.id],
            exact: true,
          });
        }
      } finally {
        finishProfileSave();
      }
    };

    syncApp();
  }, [
    isPending,
    isAuthenticated,
    loaded,
    profileConfigured,
    profileSaving,
    profileHydrated,
    profile,
    allMeals,
    finishProfileSave,
    queryClient,
    user?.id,
  ]);

  if (isAuthenticated && !profileHydrated) {
    return (
      <main className="grid min-h-screen place-items-center bg-canvas p-6">
        <section className="max-w-sm rounded-2xl border border-border bg-card p-6 text-center shadow-lg">
          <h1 className="text-lg font-black text-ink">
            {profileLoadError
              ? "Não foi possível carregar seu perfil"
              : "Carregando seu perfil..."}
          </h1>
          {profileLoadError && (
            <>
              <p className="mt-2 text-sm text-muted">
                Confira sua conexão e tente novamente.
              </p>
              <button
                type="button"
                className="mt-4 min-h-10 rounded-xl bg-brand-dark px-4 text-sm font-bold text-white"
                onClick={retryProfileLoad}
              >
                Tentar novamente
              </button>
            </>
          )}
        </section>
      </main>
    );
  }

  if (!app.loaded || !app.profileConfigured) {
    return (
      <Onboarding
        profile={app.profile}
        activityChoice={app.activityChoice}
        onActivityChange={app.setActivityChoice}
        onSubmit={app.saveProfile}
        saving={app.profileSaving}
      />
    );
  }

  const selectedDateObject = app.selectedDate
    ? dateFromStored(app.selectedDate)
    : new Date("2020-01-01T12:00:00");

  const openProfile = () => {
    app.setActivityChoice(app.profile.activity);
    app.setProfileOpen(true);
  };

  return (
    <>
      <Dashboard
        profileName={app.profile.name || user?.name || "Usuário"}
        greeting={app.greeting}
        selectedDateObject={selectedDateObject}
        weekDays={app.weekDays}
        selectedDate={app.selectedDate}
        onShiftWeek={app.shiftDate}
        onSelectDate={app.setSelectedDate}
        onOpenProfile={openProfile}
        remaining={app.target - visibleTotals.calories}
        weeklyDifference={totalDifference}
        weeklyDaysCount={daysWithMoreThanTwoMeals.length}
        weeklySummaryLocked={!isPending && !isAuthenticated}
        target={app.target}
        waterGoalMl={Math.round(app.profile.weight * 35)}
        totals={visibleTotals}
        mealsLoading={isPending || (isAuthenticated && mealsLoading)}
        progress={
          app.target > 0
          ? Math.min((visibleTotals.calories / app.target) * 100, 100)
            : 0
        }
        maintenance={app.maintenance}
        bmr={app.bmr}
        macroTargets={app.macroTargets}
        meals={visibleMeals}
        onOpenMeal={() => app.setMealOpen(true)}
        onRemoveMeal={app.removeMeal}
      />
      <ProfileModal
        open={app.profileOpen}
        profile={app.profile}
        activityChoice={app.activityChoice}
        onActivityChange={app.setActivityChoice}
        onSubmit={app.saveProfile}
        saving={app.profileSaving}
        onClose={() => app.setProfileOpen(false)}
      />
      <MealModal
        open={app.mealOpen}
        description={app.mealDescription}
        draft={app.mealDraft}
        analyzing={app.analyzingMeal}
        saving={app.savingMeal}
        error={app.mealError}
        onDescriptionChange={app.setMealDescription}
        onDraftChange={app.setMealDraft}
        onAnalyze={app.analyzeMeal}
        onSubmit={app.addMeal}
        onClose={() => app.setMealOpen(false)}
      />
    </>
  );
}
