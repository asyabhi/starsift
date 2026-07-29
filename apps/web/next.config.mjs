/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // The shared contract package ships TypeScript source, so Next must transpile it.
  transpilePackages: ['@starsift/contract'],
};

export default nextConfig;
