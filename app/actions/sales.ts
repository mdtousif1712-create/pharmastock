'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/utils/supabase/server'
import { getUserProfileAndOrg } from '@/services/user-service'

interface CartItem {
  medicineId: string
  quantity: number
  unitPrice: number
  totalPrice: number
}

export async function createSale(
  cartItems: CartItem[],
  paymentMethod: string,
  totalAmount: number
) {
  const { user, organization } = await getUserProfileAndOrg()

  if (!user || !organization) {
    return { error: 'Not authenticated' }
  }

  if (cartItems.length === 0) {
    return { error: 'Cart is empty' }
  }

  const invoiceNumber = `INV-${Date.now().toString().slice(-6)}`

  try {
    const supabase = await createClient()

    const { data, error } = await supabase.rpc('create_sale_tx', {
      p_organization_id: organization.id,
      p_invoice_number: invoiceNumber,
      p_payment_method: paymentMethod,
      p_total_amount: totalAmount,
      p_items: cartItems,
    })

    if (error) {
      console.error('Error creating sale:', error)
      return { error: error.message || 'Failed to create sale.' }
    }

    revalidatePath('/dashboard/sales')
    revalidatePath('/dashboard/medicines')
    revalidatePath('/dashboard/reports')
    revalidatePath('/dashboard')

    return { success: true, invoiceNumber: (data as string) || invoiceNumber }
  } catch (error) {
    console.error('Error creating sale:', error)
    return { error: 'Failed to create sale.' }
  }
}
