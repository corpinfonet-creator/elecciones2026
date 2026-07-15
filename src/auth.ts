import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { compare } from "bcryptjs";
import { z } from "zod";

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt" },
  providers: [Credentials({
    credentials: { email: {}, password: {} },
    authorize: async (raw) => {
      const input = z.object({ email: z.string().email(), password: z.string().min(8) }).safeParse(raw);
      const hash = process.env.ADMIN_PASSWORD_HASH;
      if (!input.success || !hash || input.data.email !== process.env.ADMIN_EMAIL || !(await compare(input.data.password, hash))) return null;
      return { id: "admin", email: input.data.email, name: "ADMINISTRADOR" };
    },
  })],
});
