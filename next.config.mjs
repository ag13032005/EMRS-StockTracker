import dns from 'dns';

// Set public DNS resolvers BEFORE anything else loads
// Fixes MongoDB Atlas SRV lookup failures with local DNS
dns.setServers(['8.8.8.8', '1.1.1.1']);

/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
};

export default nextConfig;
