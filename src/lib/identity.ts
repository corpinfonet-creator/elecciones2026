import { createCipheriv, createDecipheriv, createHmac, randomBytes } from "node:crypto";

export type Elector = { fullName: string; provider: "mock" | "decolecta" | "reniec" };

export class IdentityUnavailableError extends Error {}
export class ElectorNotFoundError extends Error {}

export function hashDni(dni: string) {
  const secret = process.env.DNI_HASH_SECRET;
  if (!secret) throw new IdentityUnavailableError("DNI_HASH_SECRET no está configurado.");
  return createHmac("sha256", secret).update(dni).digest("hex");
}

function getEncryptionKey() {
  const value = process.env.DNI_ENCRYPTION_KEY;
  if (!value || !/^[a-f0-9]{64}$/i.test(value)) {
    throw new IdentityUnavailableError("DNI_ENCRYPTION_KEY no está configurado correctamente.");
  }
  return Buffer.from(value, "hex");
}

export function encryptDni(dni: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", getEncryptionKey(), iv);
  const ciphertext = Buffer.concat([cipher.update(dni, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `v1:${iv.toString("base64url")}:${tag.toString("base64url")}:${ciphertext.toString("base64url")}`;
}

export function decryptDni(payload: string) {
  const [version, ivValue, tagValue, ciphertextValue] = payload.split(":");
  if (version !== "v1" || !ivValue || !tagValue || !ciphertextValue) throw new Error("DNI_ENCRYPTED_VALUE_INVALID");
  const decipher = createDecipheriv("aes-256-gcm", getEncryptionKey(), Buffer.from(ivValue, "base64url"));
  decipher.setAuthTag(Buffer.from(tagValue, "base64url"));
  return Buffer.concat([decipher.update(Buffer.from(ciphertextValue, "base64url")), decipher.final()]).toString("utf8");
}

export async function verifyElector(dni: string): Promise<Elector> {
  const provider = process.env.IDENTITY_PROVIDER ?? "disabled";

  if (provider === "mock" && process.env.NODE_ENV !== "production") {
    if (dni !== process.env.MOCK_ELECTOR_DNI) throw new ElectorNotFoundError("DNI no registrado en el entorno de prueba.");
    return { fullName: (process.env.MOCK_ELECTOR_NAME ?? "ELECTOR DE PRUEBA").toUpperCase(), provider: "mock" };
  }

  if (provider === "decolecta") {
    const token = process.env.DECOLECTA_API_TOKEN;
    const endpoint = process.env.DECOLECTA_API_URL;
    if (!token || !endpoint) throw new IdentityUnavailableError("El servicio de consulta DNI no está configurado.");

    const url = new URL(endpoint);
    url.searchParams.set("numero", dni);
    let response: Response;
    try {
      response = await fetch(url, {
        headers: {
          accept: "application/json",
          authorization: `Bearer ${token}`,
          referer: "https://apis.net.pe/consulta-dni-api",
        },
        cache: "no-store",
        signal: AbortSignal.timeout(10_000),
      });
    } catch {
      throw new IdentityUnavailableError("El servicio de consulta DNI no respondió a tiempo.");
    }

    if (response.status === 404) throw new ElectorNotFoundError("DNI no encontrado.");
    if (response.status === 422) throw new ElectorNotFoundError("El DNI no tiene un formato válido.");
    if (response.status === 401 || response.status === 403) throw new IdentityUnavailableError("La credencial del servicio DNI no está autorizada.");
    if (!response.ok) throw new IdentityUnavailableError("El servicio de consulta DNI no está disponible.");

    const data = (await response.json()) as {
      full_name?: string;
      first_name?: string;
      first_last_name?: string;
      second_last_name?: string;
      nombres?: string;
      apellidoPaterno?: string;
      apellidoMaterno?: string;
      nombre?: string;
    };
    const fullName = data.full_name
      || data.nombre
      || [data.first_last_name, data.second_last_name, data.first_name].filter(Boolean).join(" ")
      || [data.apellidoPaterno, data.apellidoMaterno, data.nombres].filter(Boolean).join(" ");
    if (!fullName.trim()) throw new IdentityUnavailableError("El servicio DNI devolvió una respuesta incompleta.");
    return { fullName: fullName.trim().toUpperCase(), provider: "decolecta" };
  }

  if (provider !== "reniec" || !process.env.RENIEC_API_URL || !process.env.RENIEC_API_TOKEN) {
    throw new IdentityUnavailableError("La verificación oficial RENIEC aún no está configurada.");
  }

  // El convenio RENIEC define el contrato final. Nunca se registra el DNI ni la respuesta completa.
  const response = await fetch(process.env.RENIEC_API_URL, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${process.env.RENIEC_API_TOKEN}` },
    body: JSON.stringify({ dni }),
    cache: "no-store",
  });
  if (response.status === 404) throw new ElectorNotFoundError("DNI no encontrado.");
  if (!response.ok) throw new IdentityUnavailableError("RENIEC no pudo completar la validación.");
  const data = (await response.json()) as { fullName?: string };
  if (!data.fullName) throw new IdentityUnavailableError("Respuesta RENIEC inválida.");
  return { fullName: data.fullName.toUpperCase(), provider: "reniec" };
}
