import connectToDatabase from '@/lib/db'
import { getUserProfileAndOrg } from './user-service'
import { getDashboardStats } from './dashboard-service'
import { Sale as SaleModel } from '@/lib/models'

export interface ReportData {
  salesToday: number
  salesThisWeek: number
  salesThisMonth: number
  inventoryValue: number
  totalMedicines: number
  lowStockCount: number
  expiringCount: number
}

export async function getReportData(): Promise<ReportData> {
  const { organization } = await getUserProfileAndOrg()
  if (!organization) throw new Error('Not authenticated')

  await connectToDatabase()

  const stats = await getDashboardStats()
  
  const now = new Date()
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const weekStart = new Date(todayStart)
  weekStart.setDate(weekStart.getDate() - weekStart.getDay())
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)

  const sales = await SaleModel.find({ 
    organizationId: organization.id,
    createdAt: { $gte: monthStart } 
  }).lean()

  let salesToday = 0
  let salesThisWeek = 0
  let salesThisMonth = 0

  sales.forEach((sale: any) => {
    const saleDate = new Date(sale.createdAt)
    if (saleDate >= todayStart) salesToday += sale.total_amount
    if (saleDate >= weekStart) salesThisWeek += sale.total_amount
    if (saleDate >= monthStart) salesThisMonth += sale.total_amount
  })

  return {
    salesToday,
    salesThisWeek,
    salesThisMonth,
    inventoryValue: stats.stockValue,
    totalMedicines: stats.totalMedicines,
    lowStockCount: stats.lowStockCount,
    expiringCount: stats.expiringSoonCount,
  }
}
