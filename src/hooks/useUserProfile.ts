"use client";

import { useQuery } from "@tanstack/react-query";
import type { Profile } from "@/lib/nutrition";
import { useUser } from "./userHook";

type UserProfileResponse = {
  profile: Profile | null;
  weight: number | null;
};

async function fetchUserProfile(): Promise<UserProfileResponse> {
  const response = await fetch("/api/sync", { cache: "no-store" });
  const data: UserProfileResponse & { error?: string } = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Não foi possível carregar o perfil.");
  }

  return data;
}

export function useUserProfile() {
  const { user, isPending, isAuthenticated } = useUser();
  const query = useQuery({
    queryKey: ["user-profile", user?.id],
    queryFn: fetchUserProfile,
    enabled: !isPending && isAuthenticated && Boolean(user?.id),
  });

  return {
    profile: query.data?.profile ?? null,
    weight: query.data?.weight ?? null,
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
  };
}
