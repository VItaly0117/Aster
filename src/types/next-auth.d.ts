import type { Role } from "@prisma/client";
import type { DefaultSession } from "next-auth";

// Типізація додаткових полів, які ми кладемо в JWT і сесію (src/auth.config.ts),
// щоб session.user.role мав тип Role, а не any.

declare module "next-auth" {
  interface User {
    role: Role;
    firstName: string;
    lastName: string;
  }

  interface Session {
    user: {
      id: string;
      role: Role;
      firstName: string;
      lastName: string;
    } & DefaultSession["user"];
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    id: string;
    role: Role;
    firstName: string;
    lastName: string;
  }
}
