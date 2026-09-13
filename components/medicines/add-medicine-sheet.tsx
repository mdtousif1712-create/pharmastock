'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger, SheetFooter } from '@/components/ui/sheet'
import { addMedicine } from '@/app/actions/medicine'
import { useToast } from '@/hooks/use-toast'
import { Plus } from 'lucide-react'

export function AddMedicineSheet() {
  const [open, setOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const { toast } = useToast()

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsLoading(true)
    
    const formData = new FormData(event.currentTarget)
    const result = await addMedicine(formData)
    
    setIsLoading(false)

    if (result?.error) {
      toast({
        title: 'Error',
        description: result.error,
        variant: 'destructive',
      })
    } else {
      toast({
        title: 'Success',
        description: 'Medicine added successfully.',
      })
      setOpen(false)
    }
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={<Button variant="default" />}>
        <Plus className="mr-2 h-4 w-4" /> Add Medicine
      </SheetTrigger>
      <SheetContent className="overflow-y-auto sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Add Medicine</SheetTitle>
          <SheetDescription>
            Add a new medicine to your inventory.
          </SheetDescription>
        </SheetHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="name">Medicine Name *</Label>
            <Input id="name" name="name" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="generic_name">Generic Name</Label>
            <Input id="generic_name" name="generic_name" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Input id="category" name="category" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="batch_number">Batch Number *</Label>
            <Input id="batch_number" name="batch_number" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="expiry_date">Expiry Date *</Label>
            <Input id="expiry_date" name="expiry_date" type="date" required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="quantity">Quantity *</Label>
              <Input id="quantity" name="quantity" type="number" min="0" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="minimum_stock">Min. Stock *</Label>
              <Input id="minimum_stock" name="minimum_stock" type="number" min="0" defaultValue={10} required />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="purchase_price">Purchase Price (₹) *</Label>
              <Input id="purchase_price" name="purchase_price" type="number" min="0" step="0.01" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="selling_price">Selling Price (₹) *</Label>
              <Input id="selling_price" name="selling_price" type="number" min="0" step="0.01" required />
            </div>
          </div>
          {/* We will add supplier dropdown here later once we have suppliers */}
          <SheetFooter className="mt-6">
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? 'Saving...' : 'Add Medicine'}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  )
}
