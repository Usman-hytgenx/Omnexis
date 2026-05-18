const path = require('path')

/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    staleTimes: {
      dynamic: 0,
    },
  },
  turbopack: {
    resolveAlias: {
      '@': path.resolve(__dirname),
    },
  },
}

module.exports = nextConfig
