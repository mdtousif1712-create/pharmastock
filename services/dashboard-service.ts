import { createClient } from '@/utils/supabase/server'
import { getUserProfileAndOrg } from './user-service'
import { getMedicineStatus, mapMedicineRow } from './medicine-service'

export interface DashboardStats {
  totalMedicines: number
  lowStockCount: number
  expiringSoonCount: number
  stockValue: number
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const { organization } = await getUserProfileAndOrg()
  if (!organization) {
    return { totalMedicines: 0, lowStockCount: 0, expiringSoonCount: 0, stockValue: 0 }
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('medicines')
    .select('id, expiry_date, quantity, purchase_price, minimum_stock')
    .eq('organization_id', organization.id)

  if (error || !data) {
    return { totalMedicines: 0, lowStockCount: 0, expiringSoonCount: 0, stockValue: 0 }
  }

  let stockValue = 0
  let lowStockCount = 0
  let expiringSoonCount = 0

  for (const row of data) {
    const med = mapMedicineRow({
      ...row,
      organization_id: organization.id,
      name: '',
      generic_name: null,
      category: null,
      batch_number: '',
      selling_price: 0,
    })
    stockValue += med.quantity * med.purchase_price
    const status = getMedicineStatus(med)
    if (status === 'Low Stock' || status === 'Out of Stock') {
      lowStockCount++
    } else if (status === 'Expiring Soon' || status === 'Expired') {
      expiringSoonCount++
    }
  }

  return {
    totalMedicines: data.length,
    lowStockCount,
    expiringSoonCount,
    stockValue,
  }
}
