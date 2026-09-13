import connectToDatabase from '@/lib/db'
import { Medicine as MedicineModel } from '@/lib/models'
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
  supplier?: { id: string, name: string } | null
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

export async function getMedicines(search?: string) {
  const { organization } = await getUserProfileAndOrg()
  if (!organization) throw new Error('Not authenticated')

  await connectToDatabase()

  let query: any = { organizationId: organization.id }
  if (search) {
    query.name = { $regex: search, $options: 'i' }
  }

  const meds = await MedicineModel.find(query)
    .populate('supplierId', 'name')
    .sort({ name: 1 })
    .lean()

  return meds.map((m: any) => ({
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
    supplier: m.supplierId ? { id: m.supplierId._id.toString(), name: m.supplierId.name } : null
  })) as Medicine[]
}

export async function getMedicine(id: string) {
  const { organization } = await getUserProfileAndOrg()
  if (!organization) return null

  await connectToDatabase()

  const m = await MedicineModel.findOne({ _id: id, organizationId: organization.id })
    .populate('supplierId', 'name')
    .lean()

  if (!m) return null

  return {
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
    supplier: m.supplierId ? { id: m.supplierId._id.toString(), name: m.supplierId.name } : null
  } as Medicine
}
