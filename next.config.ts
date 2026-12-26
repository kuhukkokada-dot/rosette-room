import type { NextConfig } from 'next'
import path from 'path'
const config: NextConfig = {
  agentRules: false,
  devIndicators: false,
  images: { formats: ['image/webp'], qualities: [75, 88] },
  turbopack: { root: path.resolve('.') },
}
export default config
