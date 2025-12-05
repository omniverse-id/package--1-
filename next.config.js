/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    appDir: true,
  },
  images: {
    domains: ['api.openai.com', 'openrouter.ai', 'huggingface.co'],
  },
}

module.exports = nextConfig