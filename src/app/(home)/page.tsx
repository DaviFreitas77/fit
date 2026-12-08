"use client";

import { Dashboard } from "@/components/Dashboard";
import { MealModal } from "@/components/meal/MealModal";
import { Onboarding } from "@/components/Onboarding";
import { ProfileModal } from "@/components/profile/ProfileModal";

import { useDate } from "@/hooks/useDate";
import { useMeals } from "@/hooks/useMeals";
import { useUser } from "@/hooks/userHook";
import { useUserProfile } from "@/hooks/useUserProfile";
import { useState } from "react";

export default function Home() {
  const { user, isPending, isAuthenticated } = useUser();
  const date = useDate();
  const meal = useMeals(date.selectedDate);
  const profile = useUserProfile(meal.allMeals, meal.loaded);
  const [selectedWeek, setSelectedWeek] = useState<"weekRange" | "previous">(
    "weekRange",
  );
  const weeklySummary = date.calculateWeeklySummary(
    meal.registeredMeals,
    profile.target,
    profile.profile.goal,
    selectedWeek,
  );
  const loaded = profile.loaded && date.loaded && meal.loaded;
  const remaining = profile.target - meal.totals.calories;
  const progress =
    profile.target > 0
      ? Math.min((meal.totals.calories / profile.target) * 100, 100)
      : 0;
  const weeklyDaysCount = weeklySummary.daysWithMoreThanTwoMeals.length;

  if (isAuthenticated && !profile.profileHydrated) {
    return (
      <main className="grid min-h-screen place-items-center bg-canvas p-6">
        <section className="max-w-sm rounded-2xl border border-border bg-card p-6 text-center shadow-lg">
          <h1 className="text-lg font-black text-ink">
            {profile.profileLoadError
              ? "Não foi possível carregar seu perfil"
              : "Carregando seu perfil..."}
          </h1>
          {profile.profileLoadError && (
            <>
              <p className="mt-2 text-sm text-muted">
                Confira sua conexão e tente novamente.
              </p>
              <button
                type="button"
                className="mt-4 min-h-10 rounded-xl bg-brand-dark px-4 text-sm font-bold text-white"
                onClick={profile.retryProfileLoad}
              >
                Tentar novamente
              </button>
            </>
          )}
        </section>
      </main>
    );
  }

  if (!loaded || !profile.profileConfigured) {
    return (
      <Onboarding
        profile={profile.profile}
        activityChoice={profile.activityChoice}
        onActivityChange={profile.setActivityChoice}
        onSubmit={profile.saveProfile}
        saving={profile.profileSaving}
      />
    );
  }


  return (
    <>
      <Dashboard
        profileName={profile.profile.name || user?.name || "Usuário"}
        greeting={date.greeting}
        selectedDateObject={date.selectedDateObject}
        weekDays={date.weekDays}
        selectedDate={date.selectedDate}
        onShiftWeek={date.shiftDate}
        onSelectDate={date.setSelectedDate}
        onOpenProfile={profile.openProfile}
        previousWeekDays={date.previousWeekDays}
        remaining={remaining}
        weeklyDifference={weeklySummary.totalDifference}
        weeklyDaysCount={weeklyDaysCount}
        weeklySummaryLocked={!isPending && !isAuthenticated}
        target={profile.target}
        waterGoalMl={profile.waterGoalMl}
        totals={meal.totals}
        mealsLoading={meal.mealsLoading}
        progress={progress}
        maintenance={profile.maintenance}
        bmr={profile.bmr}
        macroTargets={profile.macroTargets}
        meals={meal.meals}
        onOpenMeal={() => meal.setMealOpen(true)}
        setSelectedWeek={setSelectedWeek}
        selectedWeek={selectedWeek}
        onRemoveMeal={meal.removeMeal}
      />
      <ProfileModal
        open={profile.profileOpen}
        profile={profile.profile}
        activityChoice={profile.activityChoice}
        onActivityChange={profile.setActivityChoice}
        onSubmit={profile.saveProfile}
        saving={profile.profileSaving}
        onClose={() => profile.setProfileOpen(false)}
      />
      <MealModal
        open={meal.mealOpen}
        description={meal.mealDescription}
        draft={meal.mealDraft}
        analyzing={meal.analyzingMeal}
        saving={meal.savingMeal}
        error={meal.mealError}
        onDescriptionChange={meal.setMealDescription}
        onDraftChange={meal.setMealDraft}
        onAnalyze={meal.analyzeMeal}
        onSubmit={meal.addMeal}
        onClose={() => meal.setMealOpen(false)}
      />
    </>
  );
}
