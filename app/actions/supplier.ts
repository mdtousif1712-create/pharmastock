'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { createClient } from '@/utils/supabase/server'
import { getUserProfileAndOrg } from '@/services/user-service'

const supplierSchema = z.object({
  name: z.string().trim().min(1, 'Supplier name is required'),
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

  try {
    const supabase = await createClient()
    const { error } = await supabase.from('suppliers').insert({
      organization_id: organization.id,
      name: parsed.data.name,
      phone: parsed.data.phone?.trim() || null,
      email: parsed.data.email?.trim() || null,
      address: parsed.data.address?.trim() || null,
    })

    if (error) {
      console.error('Error adding supplier:', error)
      return { error: 'Failed to add supplier.' }
    }

    revalidatePath('/dashboard/suppliers')
    return { success: true }
  } catch (err) {
    console.error('Error adding supplier:', err)
    return { error: 'Failed to add supplier.' }
  }
}
