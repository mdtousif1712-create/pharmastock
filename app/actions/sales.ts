'use server'

import { revalidatePath } from 'next/cache'
import connectToDatabase from '@/lib/db'
import { Medicine, Sale, SaleItem, StockMovement } from '@/lib/models'
import { getUserProfileAndOrg } from '@/services/user-service'
import mongoose from 'mongoose'

interface CartItem {
  medicineId: string
  quantity: number
  unitPrice: number
  totalPrice: number
}

export async function createSale(cartItems: CartItem[], paymentMethod: string, totalAmount: number) {
  const { user, organization } = await getUserProfileAndOrg()
  
  if (!user || !organization) {
    return { error: 'Not authenticated' }
  }

  if (cartItems.length === 0) {
    return { error: 'Cart is empty' }
  }

  await connectToDatabase()

  // Use a Mongoose transaction if replica set is running, otherwise sequence
  // Next.js dev server with local mongodb often lacks replica sets, so we'll do sequence for safety
  
  // 1. Verify stock for all items
  for (const item of cartItems) {
    const med = await Medicine.findById(item.medicineId).lean()
    if (!med || (med as any).quantity < item.quantity) {
      return { error: `Not enough stock for ${(med as any)?.name || 'an item'}. Only ${(med as any)?.quantity || 0} available.` }
    }
  }

  const invoiceNumber = `INV-${Date.now().toString().slice(-6)}`

  try {
    // 2. Create Sale
    const sale = await Sale.create({
      organizationId: organization.id,
      invoice_number: invoiceNumber,
      total_amount: totalAmount,
      payment_method: paymentMethod,
      created_by: user.id
    })

    // 3. Create Sale Items, update stock, create stock movements
    const saleItemsData = cartItems.map(item => ({
      saleId: sale._id,
      medicineId: item.medicineId,
      quantity: item.quantity,
      unit_price: item.unitPrice,
      total_price: item.totalPrice
    }))

    await SaleItem.insertMany(saleItemsData)

    // Deduct stock and log movements
    for (const item of cartItems) {
      await Medicine.findByIdAndUpdate(item.medicineId, {
        $inc: { quantity: -item.quantity }
      })

      await StockMovement.create({
        organizationId: organization.id,
        medicineId: item.medicineId,
        type: 'SALE',
        quantity: -item.quantity,
        referenceId: sale._id,
        reason: `Sale ${invoiceNumber}`,
        created_by: user.id
      })
    }

    revalidatePath('/sales')
    revalidatePath('/medicines')
    revalidatePath('/dashboard')
    
    return { success: true, invoiceNumber: sale.invoice_number }
  } catch (error) {
    console.error('Error creating sale:', error)
    return { error: 'Failed to create sale.' }
  }
}
