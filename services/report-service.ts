import { createClient } from '@/utils/supabase/server'
import { getUserProfileAndOrg } from './user-service'
import { getDashboardStats } from './dashboard-service'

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

  const supabase = await createClient()

  const now = new Date()
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const weekStart = new Date(todayStart)
  weekStart.setDate(weekStart.getDate() - weekStart.getDay())
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)

  const [stats, { data: sales, error }] = await Promise.all([
    getDashboardStats(),
    supabase
      .from('sales')
      .select('total_amount, created_at')
      .eq('organization_id', organization.id)
      .gte('created_at', monthStart.toISOString()),
  ])

  if (error) {
    console.error('Error loading sales report:', error)
    throw new Error('Failed to load report data')
  }

  let salesToday = 0
  let salesThisWeek = 0
  let salesThisMonth = 0

  for (const sale of sales ?? []) {
    const amount = Number(sale.total_amount)
    const saleDate = new Date(sale.created_at)
    if (saleDate >= todayStart) salesToday += amount
    if (saleDate >= weekStart) salesThisWeek += amount
    if (saleDate >= monthStart) salesThisMonth += amount
  }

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
