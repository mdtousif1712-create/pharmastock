import connectToDatabase from '@/lib/db'
import { Sale as SaleModel, SaleItem as SaleItemModel, User } from '@/lib/models'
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

export async function getSales(limit = 50) {
  const { organization } = await getUserProfileAndOrg()
  if (!organization) throw new Error('Not authenticated')

  await connectToDatabase()

  const sales = await SaleModel.find({ organizationId: organization.id })
    .populate({ path: 'created_by', select: 'fullName', model: User })
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean()

  return sales.map((s: any) => ({
    id: s._id.toString(),
    organization_id: s.organizationId.toString(),
    invoice_number: s.invoice_number,
    total_amount: s.total_amount,
    payment_method: s.payment_method,
    created_by: s.created_by?._id.toString(),
    created_at: s.createdAt.toISOString(),
    created_by_profile: s.created_by ? { full_name: s.created_by.fullName } : undefined,
  })) as Sale[]
}

export async function getSale(id: string) {
  const { organization } = await getUserProfileAndOrg()
  if (!organization) throw new Error('Not authenticated')

  await connectToDatabase()

  const s = await SaleModel.findOne({ _id: id, organizationId: organization.id })
    .populate({ path: 'created_by', select: 'fullName', model: User })
    .lean()

  if (!s) return null

  const items = await SaleItemModel.find({ saleId: id })
    .populate('medicineId', 'name generic_name')
    .lean()

  return { 
    sale: {
      id: s._id.toString(),
      organization_id: s.organizationId.toString(),
      invoice_number: s.invoice_number,
      total_amount: s.total_amount,
      payment_method: s.payment_method,
      created_by: s.created_by?._id.toString(),
      created_at: s.createdAt.toISOString(),
      created_by_profile: s.created_by ? { full_name: s.created_by.fullName } : undefined,
    } as Sale, 
    items: items.map((i: any) => ({
      id: i._id.toString(),
      sale_id: i.saleId.toString(),
      medicine_id: i.medicineId?._id.toString(),
      quantity: i.quantity,
      unit_price: i.unit_price,
      total_price: i.total_price,
      medicine: i.medicineId ? { name: i.medicineId.name, generic_name: i.medicineId.generic_name } : undefined
    }))
  }
}
