import { createClient } from '@/utils/supabase/server'
import { getUserProfileAndOrg } from './user-service'
import { Medicine, MedicineStatus, getMedicineStatus, mapMedicineRow } from './medicine-service'

export interface Alert {
  medicine: Medicine
  status: MedicineStatus
}

export async function getAlerts(): Promise<Alert[]> {
  const { organization } = await getUserProfileAndOrg()
  if (!organization) return []

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('medicines')
    .select(
      'id, organization_id, name, generic_name, category, batch_number, expiry_date, quantity, purchase_price, selling_price, minimum_stock'
    )
    .eq('organization_id', organization.id)

  if (error || !data) return []

  const alerts: Alert[] = []

  for (const row of data) {
    const med = mapMedicineRow(row)
    const status = getMedicineStatus(med)
    if (status !== 'Good') {
      alerts.push({ medicine: med, status })
    }
  }

  const priorityMap: Record<MedicineStatus, number> = {
    Good: 5,
    'Low Stock': 4,
    'Expiring Soon': 3,
    'Out of Stock': 2,
    Expired: 1,
  }

  alerts.sort((a, b) => priorityMap[a.status] - priorityMap[b.status])

  return alerts
}
