'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { createClient } from '@/utils/supabase/server'
import { getUserProfileAndOrg } from '@/services/user-service'

const medicineSchema = z.object({
  name: z.string().trim().min(1, 'Medicine name is required'),
  generic_name: z.string().optional(),
  category: z.string().optional(),
  batch_number: z.string().trim().min(1, 'Batch number is required'),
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

  try {
    const supabase = await createClient()

    const { data: med, error: medError } = await supabase
      .from('medicines')
      .insert({
        organization_id: organization.id,
        name: parsed.data.name,
        generic_name: parsed.data.generic_name?.trim() || null,
        category: parsed.data.category?.trim() || null,
        batch_number: parsed.data.batch_number,
        expiry_date: new Date(parsed.data.expiry_date).toISOString(),
        quantity: parsed.data.quantity,
        minimum_stock: parsed.data.minimum_stock,
        purchase_price: parsed.data.purchase_price,
        selling_price: parsed.data.selling_price,
      })
      .select('id')
      .single()

    if (medError || !med) {
      console.error('Error adding medicine:', medError)
      return { error: 'Failed to add medicine.' }
    }

    if (parsed.data.quantity > 0) {
      const { error: moveError } = await supabase.from('stock_movements').insert({
        organization_id: organization.id,
        medicine_id: med.id,
        type: 'PURCHASE',
        quantity: parsed.data.quantity,
        reason: 'Initial stock entry',
        created_by: user.id,
      })
      if (moveError) {
        console.error('Error recording initial stock movement:', moveError)
      }
    }
  } catch (err) {
    console.error('Error adding medicine:', err)
    return { error: 'Failed to add medicine.' }
  }

  revalidatePath('/dashboard/medicines')
  revalidatePath('/dashboard')
  return { success: true }
}

export async function searchMedicines(term: string) {
  const { user, organization } = await getUserProfileAndOrg()
  if (!user || !organization) return []

  const cleanTerm = term.trim().replace(/[,%()]/g, '')
  if (!cleanTerm) return []

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('medicines')
    .select('id, name, quantity, selling_price')
    .eq('organization_id', organization.id)
    .gt('quantity', 0)
    .ilike('name', `%${cleanTerm}%`)
    .limit(10)

  if (error || !data) return []

  return data.map((m) => ({
    id: m.id,
    name: m.name,
    quantity: Number(m.quantity),
    selling_price: Number(m.selling_price),
  }))
}
