import { getMedicine, getMedicineStatus } from '@/services/medicine-service'
import { notFound } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { format } from 'date-fns'
import { Button, buttonVariants } from '@/components/ui/button'
import { ArrowLeft, Plus, Minus } from 'lucide-react'
import Link from 'next/link'
import connectToDatabase from '@/lib/db'
import { StockMovement, User } from '@/lib/models'

export default async function MedicineDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const medicine = await getMedicine(id)

  if (!medicine) {
    notFound()
  }

  // Fetch stock history
  await connectToDatabase()
  const stockHistoryRaw = await StockMovement.find({ medicineId: id })
    .populate({ path: 'created_by', select: 'fullName', model: User })
    .sort({ createdAt: -1 })
    .limit(50)
    .lean()

  const stockHistory = stockHistoryRaw.map((m: any) => ({
    id: m._id.toString(),
    type: m.type,
    quantity: m.quantity,
    reason: m.reason,
    created_at: m.createdAt.toISOString(),
    created_by_profile: m.created_by ? { full_name: m.created_by.fullName } : null
  }))

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/medicines" className={buttonVariants({ variant: 'outline', size: 'icon' })}>
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{medicine.name}</h1>
          <p className="text-muted-foreground">{medicine.generic_name}</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Medicine Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="font-semibold text-muted-foreground">Category</p>
                <p>{medicine.category || '-'}</p>
              </div>
              <div>
                <p className="font-semibold text-muted-foreground">Batch</p>
                <p>{medicine.batch_number}</p>
              </div>
              <div>
                <p className="font-semibold text-muted-foreground">Expiry</p>
                <p>{format(new Date(medicine.expiry_date), 'dd/MM/yyyy')}</p>
              </div>
              <div>
                <p className="font-semibold text-muted-foreground">Status</p>
                <p><Badge variant="outline">{getMedicineStatus(medicine)}</Badge></p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Pricing & Stock</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="font-semibold text-muted-foreground">Current Stock</p>
                <p className="text-2xl font-bold">{medicine.quantity}</p>
              </div>
              <div>
                <p className="font-semibold text-muted-foreground">Min Stock</p>
                <p>{medicine.minimum_stock}</p>
              </div>
              <div>
                <p className="font-semibold text-muted-foreground">Purchase Price</p>
                <p>₹{medicine.purchase_price.toFixed(2)}</p>
              </div>
              <div>
                <p className="font-semibold text-muted-foreground">Selling Price</p>
                <p>₹{medicine.selling_price.toFixed(2)}</p>
              </div>
              <div>
                <p className="font-semibold text-muted-foreground">Supplier</p>
                <p>{medicine.supplier?.name || '-'}</p>
              </div>
            </div>
            <div className="flex gap-2 pt-4">
              <Button className="flex-1" variant="default">
                <Plus className="mr-2 h-4 w-4" /> Add Stock
              </Button>
              <Button className="flex-1" variant="secondary">
                <Minus className="mr-2 h-4 w-4" /> Remove Stock
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Stock History</CardTitle>
          <CardDescription>Recent movements for this medicine.</CardDescription>
        </CardHeader>
        <CardContent>
          {stockHistory && stockHistory.length > 0 ? (
            <div className="space-y-4">
              {stockHistory.map((movement) => (
                <div key={movement.id} className="flex justify-between items-center border-b pb-4 last:border-0 last:pb-0">
                  <div>
                    <p className="font-medium">
                      {movement.type === 'PURCHASE' || movement.type === 'RETURN' || (movement.type === 'ADJUSTMENT' && movement.quantity > 0) ? '+' : '-'}
                      {Math.abs(movement.quantity)} {movement.type}
                    </p>
                    <p className="text-sm text-muted-foreground">{movement.reason}</p>
                  </div>
                  <div className="text-right text-sm text-muted-foreground">
                    <p>{format(new Date(movement.created_at), 'dd/MM/yyyy HH:mm')}</p>
                    <p>by {(movement.created_by_profile as any)?.full_name || 'User'}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No stock history available.</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
