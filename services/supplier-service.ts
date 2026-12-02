import { createClient } from '@/utils/supabase/server'
import { getUserProfileAndOrg } from './user-service'

export interface Supplier {
  id: string
  organization_id: string
  name: string
  phone: string | null
  email: string | null
  address: string | null
  created_at: string
  medicines: { count: number }[]
}

interface SupplierRow {
  id: string
  organization_id: string
  name: string
  phone: string | null
  email: string | null
  address: string | null
  created_at: string
  medicines?: { count: number }[] | null
}

export async function getSuppliers(): Promise<Supplier[]> {
  const { organization } = await getUserProfileAndOrg()
  if (!organization) throw new Error('Not authenticated')

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('suppliers')
    .select('id, organization_id, name, phone, email, address, created_at, medicines(count)')
    .eq('organization_id', organization.id)
    .order('name', { ascending: true })

  if (error) {
    console.error('Error fetching suppliers:', error)
    throw new Error('Failed to load suppliers')
  }

  return ((data ?? []) as SupplierRow[]).map((s) => ({
    id: s.id,
    organization_id: s.organization_id,
    name: s.name,
    phone: s.phone ?? null,
    email: s.email ?? null,
    address: s.address ?? null,
    created_at: s.created_at,
    medicines: Array.isArray(s.medicines) ? s.medicines : [{ count: 0 }],
  }))
}
