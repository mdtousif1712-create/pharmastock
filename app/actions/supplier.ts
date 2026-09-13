'use server'

import { revalidatePath } from 'next/cache'
import connectToDatabase from '@/lib/db'
import { Supplier } from '@/lib/models'
import { getUserProfileAndOrg } from '@/services/user-service'
import { z } from 'zod'

const supplierSchema = z.object({
  name: z.string().min(1, 'Supplier name is required'),
  phone: z.string().optional(),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
  address: z.string().optional(),
})

export async function addSupplier(formData: FormData) {
  const { user, organization } = await getUserProfileAndOrg()
  
  if (!user || !organization) {
    return { error: 'Not authenticated' }
  }

  const data = Object.fromEntries(formData.entries())
  const parsed = supplierSchema.safeParse(data)

  if (!parsed.success) {
    return { error: parsed.error.errors[0].message }
  }

  await connectToDatabase()

  try {
    await Supplier.create({
      organizationId: organization.id,
      name: parsed.data.name,
      phone: parsed.data.phone || null,
      email: parsed.data.email || null,
      address: parsed.data.address || null,
    })

    revalidatePath('/suppliers')
    return { success: true }
  } catch (err: any) {
    console.error('Error adding supplier:', err)
    return { error: 'Failed to add supplier.' }
  }
}
