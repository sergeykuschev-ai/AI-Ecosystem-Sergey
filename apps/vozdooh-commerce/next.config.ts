import type { NextConfig } from 'next'

const searchIndexingEnabled = process.env.SEARCH_INDEXING_ENABLED === 'true'

const nextConfig: NextConfig = {
  output: 'standalone',
  // Verify a new build without replacing the running private preview's artifacts.
  distDir: process.env.VOZDOOH_ISOLATED_BUILD === 'true' ? '.next-verify' : '.next',
  poweredByHeader: false,
  reactStrictMode: true,
  // Let the thirteen exact legacy URLs reach Proxy before slash normalization. The rule
  // below retains slash removal for other application paths (Next excludes its
  // reserved /_next asset paths from user-defined redirect rules).
  skipTrailingSlashRedirect: true,
  async redirects() {
    return [{
      source: '/:path((?!aromaty-dlya-doma/$|aromaty-dlya-doma/aromaty-dlya-avtomobilya/vinove/$|aromaty-dlya-doma/aromaticheskie-svechi/vellutier/$|kontakty\\.html/$|aromaty-dlya-doma/aromaticheskie-svechi/$|dostavka\\.html/$|decor-classic-diffuzor-aramara-250ml\\.html/$|vellutier-svecha-bolshaya-vecherniy-tost-515gr-midnight-toast\\.html/$|aromaty-dlya-doma/aromatizaciya-biznesa/apparat-dlya-aromatizacii-pomeshcheniy-aromagroup-dispenser-liquid-pro\\.html/$|aromaty-dlya-doma/aromaty-dlya-avtomobilya/vinove/aromatizator-dlya-avtomobilya-vinove-leather-espresso-korichnevaya-koja-indianapolis-indianapolis\\.html/$|aromaty-dlya-doma/na-vyvod/keramicheskaya-vaza-dlya-aromapopurri-christian-tortu\\.html/$|aromaty-dlya-doma/aromaticheskie-diffuzory-s-palochkami/cultimilano/refil-dlya-zapravki-diffuzora-the-1000ml\\.html/$|aromaty-dlya-doma/aromaticheskie-diffuzory-s-palochkami/culti-milano/stile-classic-diffuzor-supreme-amber-250ml\\.html/$).+)/',
      destination: '/:path',
      permanent: true,
    }]
  },
  turbopack: { root: process.cwd() },
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [],
  },
  async headers() {
    return [{
      source: '/(.*)',
      headers: [
        ...(!searchIndexingEnabled ? [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] : []),
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
      ],
    }]
  },
}

export default nextConfig
