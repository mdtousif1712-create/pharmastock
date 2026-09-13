import connectToDatabase from '@/lib/db'
import { getUserProfileAndOrg } from './user-service'
import { getAlerts } from './alert-service'
import { Medicine as MedicineModel } from '@/lib/models'

export interface DashboardStats {
  totalMedicines: number
  lowStockCount: number
  expiringSoonCount: number
  stockValue: number
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const { organization } = await getUserProfileAndOrg()
  if (!organization) return { totalMedicines: 0, lowStockCount: 0, expiringSoonCount: 0, stockValue: 0 }

  await connectToDatabase()

  const medicines = await MedicineModel.find({ organizationId: organization.id }).lean()
  
  const alerts = await getAlerts()

  let stockValue = 0
  let lowStockCount = 0
  let expiringSoonCount = 0

  alerts.forEach(alert => {
    if (alert.status === 'Low Stock' || alert.status === 'Out of Stock') {
      lowStockCount++
    } else if (alert.status === 'Expiring Soon' || alert.status === 'Expired') {
      expiringSoonCount++
    }
  })

  medicines.forEach((med: any) => {
    stockValue += med.quantity * med.purchase_price
  })

  return {
    totalMedicines: medicines.length,
    lowStockCount,
    expiringSoonCount,
    stockValue,
  }
}
