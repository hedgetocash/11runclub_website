/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Allow iCloud Drive path characters
  experimental: {
    optimizeCss: false,
  },
  // Alte Event-URL (Insta-Bio, EventFrog, geteilte Links) leitet auf die
  // neue Dirty-Laps-Seite weiter.
  async redirects() {
    return [
      {
        source: '/enter-hillclimb',
        destination: '/dirty-laps',
        permanent: true,
      },
    ]
  },
}

module.exports = nextConfig
