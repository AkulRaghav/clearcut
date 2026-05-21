/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ["@prisma/client", "bcryptjs", "openai"],
  },
  // Increase API timeout for AI responses
  serverRuntimeConfig: {
    apiTimeout: 60000,
  },
};

module.exports = nextConfig;
