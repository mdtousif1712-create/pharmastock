import { createClient } from '@/utils/supabase/server'

export async function getUserProfileAndOrg() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { profile: null, organization: null, user: null }
  }

  const [{ data: profile }, { data: organization }] = await Promise.all([
    supabase
      .from('profiles')
      .select('id, full_name, email')
      .eq('id', user.id)
      .maybeSingle(),
    supabase
      .from('organizations')
      .select('id, name, owner_id')
      .eq('owner_id', user.id)
      .maybeSingle(),
  ])

  return {
    user: { id: user.id, email: user.email ?? '' },
    profile: profile
      ? {
          id: profile.id,
          full_name: profile.full_name,
          email: profile.email,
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
}
