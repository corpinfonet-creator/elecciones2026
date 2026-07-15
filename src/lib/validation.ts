import { z } from "zod";

export const verifyDniSchema = z.object({ dni: z.string().regex(/^\d{8}$/, "Ingresa un DNI válido de 8 dígitos.") });
export const voteSchema = z.object({ verificationId: z.string().min(10), candidateKey: z.string().min(2) });
