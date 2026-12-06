"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";
import type { FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  calculateDailyNutritionTargets,
  defaultProfile,
  type Meal,
  type Profile,
} from "@/lib/nutrition";
import { mealsQueryKey } from "./useMeals";
import {
  syncUser,
  useUser,
  type SyncUserResponse,
} from "./userHook";

async function syncInitialUserData(meals: Meal[]): Promise<SyncUserResponse> {
  const storedProfile = localStorage.getItem("nutrition-profile");
  const profile = storedProfile
    ? ({ ...defaultProfile, ...JSON.parse(storedProfile) } as Profile)
    : defaultProfile;

  return syncUser(profile, meals, false, Boolean(profile.name));
}

export function useUserProfile(meals: Meal[], mealsLoaded: boolean) {
  const { user, isPending, isAuthenticated } = useUser();
  const queryClient = useQueryClient();
  const [profile, setProfile] = useState<Profile>(defaultProfile);
  const [loaded, setLoaded] = useState(false);
  const [profileConfigured, setProfileConfigured] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);
  const [activityChoice, setActivityChoice] = useState(1.55);
  const [profileLoadedForUser, setProfileLoadedForUser] = useState<
    string | null
  >(null);
  const profileSavePending = useRef(false);

  const query = useQuery({
    queryKey: ["user-profile", user?.id],
    queryFn: async () => {
      const data = await syncInitialUserData(meals);
      if (data.mealsChanged && user?.id) {
        await queryClient.invalidateQueries({
          queryKey: mealsQueryKey(user.id),
          exact: true,
        });
      }
      return data;
    },
    enabled:
      !isPending &&
      isAuthenticated &&
      Boolean(user?.id) &&
      mealsLoaded,
    staleTime: Infinity,
  });

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;

      const storedProfile = localStorage.getItem("nutrition-profile");
      if (storedProfile) {
        const parsed = {
          ...defaultProfile,
          ...JSON.parse(storedProfile),
        } as Profile;
        setProfile(parsed);
        setActivityChoice(parsed.activity);
        setProfileConfigured(Boolean(parsed.name));
      }

      setLoaded(true);
    });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (
      !loaded ||
      !mealsLoaded ||
      isPending ||
      !isAuthenticated ||
      !user?.id ||
      query.isLoading ||
      query.isError
    ) {
      return;
    }

    let active = true;
    queueMicrotask(() => {
      if (!active) return;

      if (query.data?.profile) {
        setProfile(query.data.profile);
        setActivityChoice(query.data.profile.activity);
        setProfileConfigured(Boolean(query.data.profile.name));
      } else if (query.data?.weight != null) {
        const savedWeight = query.data.weight;
        setProfile((current) => ({
          ...current,
          weight: savedWeight,
        }));
      }

      setProfileLoadedForUser(user.id);
    });

    return () => {
      active = false;
    };
  }, [
    loaded,
    mealsLoaded,
    isPending,
    isAuthenticated,
    user?.id,
    query.isLoading,
    query.isError,
    query.data,
  ]);

  useEffect(() => {
    if (loaded) {
      localStorage.setItem("nutrition-profile", JSON.stringify(profile));
    }
  }, [profile, loaded]);

  const profileHydrated =
    !isAuthenticated || profileLoadedForUser === user?.id;
  const { bmr, maintenance, target, macroTargets } =
    calculateDailyNutritionTargets(profile);

  function openProfile() {
    setActivityChoice(profile.activity);
    setProfileOpen(true);
  }

  function retryProfileLoad() {
    void query.refetch();
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const goalType = form.get("goalType");
    const weight = Number(form.get("weight"));
    const nextProfile: Profile = {
      name: String(form.get("name")).trim(),
      sex: form.get("sex") as Profile["sex"],
      age: Number(form.get("age")),
      weight,
      height: Number(form.get("height")),
      activity: Number(form.get("activity")),
      goal: goalType === "surplus" ? 300 : -300,
      watter: weight * 35,
    };

    setProfile(nextProfile);
    setActivityChoice(nextProfile.activity);
    setProfileConfigured(true);

    if (!isAuthenticated) {
      setProfileOpen(false);
      return;
    }

    setProfileSaving(true);
    profileSavePending.current = true;
    try {
      const result = await syncUser(nextProfile, [], true, true);
      if (user?.id) {
        queryClient.setQueryData(["user-profile", user.id], result);
      }
    } catch (error) {
      console.error("Error saving user profile:", error);
    } finally {
      setProfileSaving(false);
      if (profileSavePending.current) {
        setProfileOpen(false);
        profileSavePending.current = false;
      }
    }
  }

  return {
    profile,
    weight: query.data?.weight ?? null,
    profileConfigured,
    profileOpen,
    setProfileOpen,
    profileSaving,
    profileHydrated,
    profileLoadError: query.isError,
    retryProfileLoad,
    activityChoice,
    setActivityChoice,
    loaded,
    bmr,
    maintenance,
    target,
    macroTargets,
    waterGoalMl: Math.round(profile.weight * 35),
    openProfile,
    saveProfile,
    isLoading: query.isLoading,
    isError: query.isError,
  };
}
