
import { createAuthClient } from "better-auth/react";
import {
  jwtClient,
  inferAdditionalFields,
} from "better-auth/client/plugins";

export const authClient = createAuthClient({
  baseURL:
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000",

  plugins: [
    inferAdditionalFields({
      user: {
        bloodGroup: {
          type: "string",
        },
        district: {
          type: "string",
        },
        upazila: {
          type: "string",
        },
      },
    }),
    jwtClient(),
  ],

  fetchOptions: {
    credentials: "include",
  },
});
