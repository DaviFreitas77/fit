import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  ...(process.env.NEXT_PUBLIC_URL
    ? { baseURL: process.env.NEXT_PUBLIC_URL }
    : {}),

  plugins: [
    inferAdditionalFields({
      user: {
        dateOfBirth: {
          type: "date",
          required: true,
          input: true,
        },
      },
    }),
  ],
});
