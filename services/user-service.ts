import { cache } from 'react'
import { createClient } from '@/utils/supabase/server'

interface ProfileWithOrgsRow {
  id: string
  full_name: string
  email: string
  organizations?:
    | { id: string; name: string; owner_id: string }
    | { id: string; name: string; owner_id: string }[]
    | null
}

export const getUserProfileAndOrg = cache(async () => {
  const supabase = await createClient()

  // getClaims() verifies ES256/RS256 JWTs locally without a separate Auth API round-trip
  const { data: claimsData } = await supabase.auth.getClaims()
  let userId = claimsData?.claims?.sub as string | undefined
  let userEmail = (claimsData?.claims?.email as string | undefined) ?? ''

  if (!userId) {
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      return { profile: null, organization: null, user: null }
    }
    userId = user.id
    userEmail = user.email ?? ''
  }

  const { data: profileRow } = await supabase
    .from('profiles')
    .select('id, full_name, email, organizations(id, name, owner_id)')
    .eq('id', userId)
    .maybeSingle()

  const typedProfile = profileRow as ProfileWithOrgsRow | null
  const rawOrgs = typedProfile?.organizations
  const organization = Array.isArray(rawOrgs)
    ? (rawOrgs[0] ?? null)
    : (rawOrgs ?? null)

  return {
    user: { id: userId, email: userEmail },
    profile: typedProfile
      ? {
          id: typedProfile.id,
          full_name: typedProfile.full_name,
          email: typedProfile.email,
        }
      : null,
    organization: organization
      ? {
          id: organization.id,
          name: organization.name,
          owner_id: organization.owner_id,
        }
      : null,
  }
})
