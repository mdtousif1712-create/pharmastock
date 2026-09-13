import connectToDatabase from '@/lib/db'
import { Medicine as MedicineModel } from '@/lib/models'
import { getUserProfileAndOrg } from './user-service'
import { Medicine, getMedicineStatus, MedicineStatus } from './medicine-service'

export interface Alert {
  medicine: Medicine
  status: MedicineStatus
}

export async function getAlerts(): Promise<Alert[]> {
  const { organization } = await getUserProfileAndOrg()
  if (!organization) return []

  await connectToDatabase()

  const medicines = await MedicineModel.find({ organizationId: organization.id }).lean()
  
  const alerts: Alert[] = []
  
  for (const m of medicines) {
    const med: Medicine = {
      id: m._id.toString(),
      organization_id: m.organizationId.toString(),
      name: m.name,
      generic_name: m.generic_name || null,
      category: m.category || null,
      batch_number: m.batch_number,
      expiry_date: m.expiry_date.toISOString(),
      quantity: m.quantity,
      purchase_price: m.purchase_price,
      selling_price: m.selling_price,
      minimum_stock: m.minimum_stock,
    }

    const status = getMedicineStatus(med)
    if (status !== 'Good') {
      alerts.push({ medicine: med, status })
    }
  }

  // Sort: Expired -> Out of Stock -> Expiring Soon -> Low Stock
  const priorityMap: Record<MedicineStatus, number> = {
    'Good': 5,
    'Low Stock': 4,
    'Expiring Soon': 3,
    'Out of Stock': 2,
    'Expired': 1
  }

  alerts.sort((a, b) => priorityMap[a.status] - priorityMap[b.status])

  return alerts
}
