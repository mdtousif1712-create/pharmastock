import { createClient } from '@/utils/supabase/server'
import { getUserProfileAndOrg } from './user-service'
import { addDays, isBefore } from 'date-fns'

export interface Medicine {
  id: string
  organization_id: string
  name: string
  generic_name: string | null
  category: string | null
  batch_number: string
  expiry_date: string
  quantity: number
  purchase_price: number
  selling_price: number
  minimum_stock: number
  supplier?: { id: string; name: string } | null
}

export interface StockMovementRecord {
  id: string
  type: string
  quantity: number
  reason: string | null
  created_at: string
  created_by_profile: { full_name: string } | null
}

export type MedicineStatus = 'Good' | 'Low Stock' | 'Out of Stock' | 'Expiring Soon' | 'Expired'

export function getMedicineStatus(medicine: Medicine): MedicineStatus {
  if (medicine.quantity === 0) return 'Out of Stock'

  const today = new Date()
  const expiryDate = new Date(medicine.expiry_date)

  if (isBefore(expiryDate, today)) return 'Expired'
  if (isBefore(expiryDate, addDays(today, 90))) return 'Expiring Soon'

  if (medicine.quantity <= medicine.minimum_stock) return 'Low Stock'

  return 'Good'
}

interface MedicineRow {
  id: string
  organization_id: string
  name: string
  generic_name: string | null
  category: string | null
  batch_number: string
  expiry_date: string
  quantity: number | string
  purchase_price: number | string
  selling_price: number | string
  minimum_stock: number | string
  supplier?: { id: string; name: string } | { id: string; name: string }[] | null
}

interface StockMovementRow {
  id: string
  type: string
  quantity: number | string
  reason: string | null
  created_at: string
  created_by_profile?: { full_name: string } | { full_name: string }[] | null
}

export function mapMedicineRow(m: MedicineRow): Medicine {
  const supplier = Array.isArray(m.supplier) ? (m.supplier[0] ?? null) : (m.supplier ?? null)
  return {
    id: m.id,
    organization_id: m.organization_id,
    name: m.name,
    generic_name: m.generic_name ?? null,
    category: m.category ?? null,
    batch_number: m.batch_number,
    expiry_date: m.expiry_date,
    quantity: Number(m.quantity),
    purchase_price: Number(m.purchase_price),
    selling_price: Number(m.selling_price),
    minimum_stock: Number(m.minimum_stock),
    supplier: supplier ? { id: supplier.id, name: supplier.name } : null,
  }
}

export async function getMedicines(search?: string): Promise<Medicine[]> {
  const { organization } = await getUserProfileAndOrg()
  if (!organization) throw new Error('Not authenticated')

  const supabase = await createClient()

  let query = supabase
    .from('medicines')
    .select(
      'id, organization_id, name, generic_name, category, batch_number, expiry_date, quantity, purchase_price, selling_price, minimum_stock, supplier:suppliers(id, name)'
    )
    .eq('organization_id', organization.id)
    .order('name', { ascending: true })

  if (search && search.trim()) {
    const term = search.trim().replace(/[,%()]/g, '')
    if (term) {
      query = query.or(
        `name.ilike.%${term}%,generic_name.ilike.%${term}%,batch_number.ilike.%${term}%`
      )
    }
  }

  const { data, error } = await query
  if (error) {
    console.error('Error fetching medicines:', error)
    throw new Error('Failed to load medicines')
  }

  return (data ?? []).map(mapMedicineRow)
}

export async function getMedicine(id: string): Promise<Medicine | null> {
  const { organization } = await getUserProfileAndOrg()
  if (!organization) return null

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('medicines')
    .select(
      'id, organization_id, name, generic_name, category, batch_number, expiry_date, quantity, purchase_price, selling_price, minimum_stock, supplier:suppliers(id, name)'
    )
    .eq('id', id)
    .eq('organization_id', organization.id)
    .maybeSingle()

  if (error || !data) return null

  return mapMedicineRow(data)
}

export async function getMedicineStockHistory(medicineId: string): Promise<StockMovementRecord[]> {
  const { organization } = await getUserProfileAndOrg()
  if (!organization) return []

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('stock_movements')
    .select('id, type, quantity, reason, created_at, created_by_profile:profiles(full_name)')
    .eq('medicine_id', medicineId)
    .eq('organization_id', organization.id)
    .order('created_at', { ascending: false })
    .limit(50)

  if (error || !data) return []

  return (data as StockMovementRow[]).map((m) => {
    const profile = Array.isArray(m.created_by_profile)
      ? (m.created_by_profile[0] ?? null)
      : (m.created_by_profile ?? null)
    return {
      id: m.id,
      type: m.type,
      quantity: Number(m.quantity),
      reason: m.reason ?? null,
      created_at: m.created_at,
      created_by_profile: profile ? { full_name: profile.full_name } : null,
    }
  })
}
