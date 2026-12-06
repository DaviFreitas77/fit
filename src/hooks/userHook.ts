import { authClient } from "@/lib/auth-cliente";
import type { Meal, Profile } from "@/lib/nutrition";

export type SyncUserResponse = {
  message: string;
  profile: Profile | null;
  weight: number | null;
  mealsChanged: boolean;
};

export function useUser() {
  const { data: session, isPending, error, refetch } = authClient.useSession();

  const user = session?.user ?? null;

  return {
    user,
    session,
    isPending,
    error,
    refetch,
    isAuthenticated: !!user,
  };
}

export async function syncUser(
  profile: Profile,
  meals: Meal[],
  updateProfile = false,
  profileConfigured = Boolean(profile.name),
): Promise<SyncUserResponse> {
  const response = await fetch("/api/sync", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      profile,
      meals,
      updateProfile,
      profileConfigured,
    }),
  });

  const data = (await response.json()) as SyncUserResponse & {
    error?: string;
  };

  if (!response.ok) {
    throw new Error(data.error || "Failed to sync user profile");
  }

  return data;
}
