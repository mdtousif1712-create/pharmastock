import { createClient } from '@/utils/supabase/server'
import { getUserProfileAndOrg } from './user-service'

export interface Sale {
  id: string
  organization_id: string
  invoice_number: string
  total_amount: number
  payment_method: string
  created_by: string
  created_at: string
  created_by_profile?: { full_name: string }
}

interface SaleRow {
  id: string
  organization_id: string
  invoice_number: string
  total_amount: number | string
  payment_method: string
  created_by: string
  created_at: string
  created_by_profile?: { full_name: string } | { full_name: string }[] | null
}

interface SaleItemRow {
  id: string
  sale_id: string
  medicine_id: string
  quantity: number | string
  unit_price: number | string
  total_price: number | string
  medicine?: { name: string; generic_name: string | null } | { name: string; generic_name: string | null }[] | null
}

function mapSaleRow(s: SaleRow): Sale {
  const profile = Array.isArray(s.created_by_profile)
    ? (s.created_by_profile[0] ?? null)
    : (s.created_by_profile ?? null)
  return {
    id: s.id,
    organization_id: s.organization_id,
    invoice_number: s.invoice_number,
    total_amount: Number(s.total_amount),
    payment_method: s.payment_method,
    created_by: s.created_by,
    created_at: s.created_at,
    created_by_profile: profile ? { full_name: profile.full_name } : undefined,
  }
}

export async function getSales(limit = 50): Promise<Sale[]> {
  const { organization } = await getUserProfileAndOrg()
  if (!organization) throw new Error('Not authenticated')

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('sales')
    .select(
      'id, organization_id, invoice_number, total_amount, payment_method, created_by, created_at, created_by_profile:profiles(full_name)'
    )
    .eq('organization_id', organization.id)
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) {
    console.error('Error fetching sales:', error)
    throw new Error('Failed to load sales')
  }

  return (data ?? []).map(mapSaleRow)
}

export async function getSale(id: string) {
  const { organization } = await getUserProfileAndOrg()
  if (!organization) throw new Error('Not authenticated')

  const supabase = await createClient()
  const { data: s, error: saleErr } = await supabase
    .from('sales')
    .select(
      'id, organization_id, invoice_number, total_amount, payment_method, created_by, created_at, created_by_profile:profiles(full_name)'
    )
    .eq('id', id)
    .eq('organization_id', organization.id)
    .maybeSingle()

  if (saleErr || !s) return null

  const { data: items } = await supabase
    .from('sale_items')
    .select('id, sale_id, medicine_id, quantity, unit_price, total_price, medicine:medicines(name, generic_name)')
    .eq('sale_id', id)

  return {
    sale: mapSaleRow(s),
    items: ((items ?? []) as SaleItemRow[]).map((i) => {
      const med = Array.isArray(i.medicine) ? (i.medicine[0] ?? null) : (i.medicine ?? null)
      return {
        id: i.id,
        sale_id: i.sale_id,
        medicine_id: i.medicine_id,
        quantity: Number(i.quantity),
        unit_price: Number(i.unit_price),
        total_price: Number(i.total_price),
        medicine: med ? { name: med.name, generic_name: med.generic_name } : undefined,
      }
    }),
  }
}
