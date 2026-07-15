import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Permite que los celulares de la red local carguen el runtime de desarrollo.
  allowedDevOrigins: ["192.168.1.168", "*.loca.lt"],
};

export default nextConfig;
