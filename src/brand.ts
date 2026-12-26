/* PT-826 (2026-12-26): two brands, one deployment.
   browardapplianceservice.com -> "service" (residential fleet)
   browardappliancepros.com    -> "pros" (professional audience site)
   A ?brand=pros / ?brand=service query overrides the host so either
   site can be previewed from the other domain; the host always wins
   when no override is present. */
export type BrandId = 'service' | 'pros'

export function detectBrand(): BrandId {
  if (typeof window === 'undefined') return 'service'
  const q = new URLSearchParams(window.location.search).get('brand')
  if (q === 'pros' || q === 'service') return q
  return window.location.hostname.includes('browardappliancepros') ? 'pros' : 'service'
}

export const PROS = {
  name: 'Broward Appliance Pros',
  domain: 'browardappliancepros.com',
  url: 'https://browardappliancepros.com',
  badge: '/brand/pros-badge.png',
  bookingVia: 'browardappliancepros.com',
} as const

export const SERVICE = {
  name: 'Broward Appliance Services',
  domain: 'browardapplianceservice.com',
  url: 'https://browardapplianceservice.com',
  badge: '/brand/service-badge.png',
  bookingVia: 'browardapplianceservice.com',
} as const
