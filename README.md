# El Cenepa Decide 2026

Aplicación mobile-first construida con Next.js App Router, TypeScript, Tailwind CSS, PostgreSQL, Prisma, Zod y Auth.js.

## Identidad del elector

La consulta DNI está desacoplada mediante proveedores. `IDENTITY_PROVIDER=decolecta` usa el endpoint privado de Decolecta exclusivamente desde el Route Handler del servidor; el token nunca se entrega al navegador. Este proveedor externo no equivale a una integración institucional directa con RENIEC.

En desarrollo puede usarse `IDENTITY_PROVIDER=mock` con el DNI y nombre definidos en `.env.local`. El modo mock se desactiva automáticamente en producción. El DNI se transforma con HMAC-SHA256 y nunca se persiste en texto plano.

## Desarrollo

1. Copiar `.env.example` a `.env.local` y configurar PostgreSQL.
2. Ejecutar `npm run db:migrate -- --name init`.
3. Ejecutar `npm run db:seed`.
4. Ejecutar `npm run dev`.

## Vercel

Crear una base PostgreSQL administrada (Neon desde Vercel Marketplace), enlazar el repositorio y cargar los secretos. Usar la URL agrupada en `DATABASE_URL` y la conexión directa en `DIRECT_URL`. Después ejecutar las migraciones de producción con `npx prisma migrate deploy`.

Auth.js queda reservado para administradores u operadores; el DNI del elector no crea una sesión de administración.
