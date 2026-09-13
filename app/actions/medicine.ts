'use server'

import { revalidatePath } from 'next/cache'
import connectToDatabase from '@/lib/db'
import { Medicine, StockMovement } from '@/lib/models'
import { getUserProfileAndOrg } from '@/services/user-service'
import { z } from 'zod'

const medicineSchema = z.object({
  name: z.string().min(1, 'Medicine name is required'),
  generic_name: z.string().optional(),
  category: z.string().optional(),
  batch_number: z.string().min(1, 'Batch number is required'),
  expiry_date: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Invalid expiry date',
  }),
  quantity: z.coerce.number().min(0, 'Quantity must be positive'),
  minimum_stock: z.coerce.number().min(0, 'Minimum stock must be positive'),
  purchase_price: z.coerce.number().min(0, 'Purchase price must be positive'),
  selling_price: z.coerce.number().min(0, 'Selling price must be positive'),
})

export async function addMedicine(formData: FormData) {
  const { user, organization } = await getUserProfileAndOrg()
  
  if (!user || !organization) {
    return { error: 'Not authenticated' }
  }

  const data = Object.fromEntries(formData.entries())
  const parsed = medicineSchema.safeParse(data)

  if (!parsed.success) {
    return { error: parsed.error.errors[0].message }
  }

  await connectToDatabase()

  try {
    const med = await Medicine.create({
      organizationId: organization.id,
      name: parsed.data.name,
      generic_name: parsed.data.generic_name || null,
      category: parsed.data.category || null,
      batch_number: parsed.data.batch_number,
      expiry_date: new Date(parsed.data.expiry_date),
      quantity: parsed.data.quantity,
      minimum_stock: parsed.data.minimum_stock,
      purchase_price: parsed.data.purchase_price,
      selling_price: parsed.data.selling_price,
    })

    if (parsed.data.quantity > 0) {
      await StockMovement.create({
        organizationId: organization.id,
        medicineId: med._id,
        type: 'PURCHASE',
        quantity: parsed.data.quantity,
        reason: 'Initial stock entry',
        created_by: user.id,
      })
    }
  } catch (err: any) {
    console.error('Error adding medicine:', err)
    return { error: 'Failed to add medicine.' }
  }

  revalidatePath('/medicines')
  return { success: true }
}

export async function searchMedicines(term: string) {
  const { user, organization } = await getUserProfileAndOrg()
  if (!user || !organization) return []

  await connectToDatabase()

  const meds = await Medicine.find({
    organizationId: organization.id,
    name: { $regex: term, $options: 'i' },
    quantity: { $gt: 0 }
  })
  .select('id name quantity selling_price')
  .limit(10)
  .lean()

  return meds.map((m: any) => ({
    id: m._id.toString(),
    name: m.name,
    quantity: m.quantity,
    selling_price: m.selling_price
  }))
}
