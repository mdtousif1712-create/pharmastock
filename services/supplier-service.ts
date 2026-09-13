import connectToDatabase from '@/lib/db'
import { Supplier as SupplierModel, Medicine } from '@/lib/models'
import { getUserProfileAndOrg } from './user-service'

export interface Supplier {
  id: string
  organization_id: string
  name: string
  phone: string | null
  email: string | null
  address: string | null
  created_at: string
  medicines: { count: number }[]
}

export async function getSuppliers() {
  const { organization } = await getUserProfileAndOrg()
  if (!organization) throw new Error('Not authenticated')

  await connectToDatabase()
  
  const suppliers = await SupplierModel.find({ organizationId: organization.id })
    .sort({ name: 1 })
    .lean()

  // We need to count medicines for each supplier
  const supplierIds = suppliers.map((s: any) => s._id)
  
  // Aggregate medicine counts
  const medCounts = await Medicine.aggregate([
    { $match: { supplierId: { $in: supplierIds } } },
    { $group: { _id: '$supplierId', count: { $sum: 1 } } }
  ])

  const countMap = new Map(medCounts.map(c => [c._id.toString(), c.count]))

  return suppliers.map((s: any) => ({
    id: s._id.toString(),
    organization_id: s.organizationId.toString(),
    name: s.name,
    phone: s.phone || null,
    email: s.email || null,
    address: s.address || null,
    created_at: s.createdAt.toISOString(),
    medicines: [{ count: countMap.get(s._id.toString()) || 0 }]
  })) as Supplier[]
}
