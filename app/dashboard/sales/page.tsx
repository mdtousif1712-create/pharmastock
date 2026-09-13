import { getSales } from '@/services/sales-service'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { format } from 'date-fns'
import Link from 'next/link'
import { Button, buttonVariants } from '@/components/ui/button'
import { Plus, Receipt, Calendar, CreditCard, User } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'

export default async function SalesPage() {
  const sales = await getSales()

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Sales</h1>
          <p className="text-muted-foreground">View and manage your sales history.</p>
        </div>
        <Link href="/dashboard/sales/new" className={buttonVariants({ variant: 'default' })}>
          <Plus className="mr-2 h-4 w-4" />
          New Sale
        </Link>
      </div>

      {/* Desktop Table View */}
      <div className="hidden md:block border rounded-md bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Invoice</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Payment Method</TableHead>
              <TableHead>Created By</TableHead>
              <TableHead className="text-right">Total Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sales.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center">
                  No sales found. Create a new sale to get started.
                </TableCell>
              </TableRow>
            ) : (
              sales.map((sale) => (
                <TableRow key={sale.id}>
                  <TableCell className="font-medium text-primary hover:underline">
                    {/* We can link to individual sale details later */}
                    {sale.invoice_number}
                  </TableCell>
                  <TableCell>{format(new Date(sale.created_at), 'dd/MM/yyyy HH:mm')}</TableCell>
                  <TableCell>{sale.payment_method}</TableCell>
                  <TableCell>{sale.created_by_profile?.full_name || '-'}</TableCell>
                  <TableCell className="text-right font-semibold">₹{sale.total_amount.toFixed(2)}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Mobile Card View */}
      <div className="md:hidden flex flex-col gap-3">
        {sales.length === 0 ? (
          <Card className="bg-slate-50 border-dashed">
            <CardContent className="p-6 text-center text-sm text-slate-500">
              No sales found. Create a new sale to get started.
            </CardContent>
          </Card>
        ) : (
          sales.map((sale) => (
            <Card key={sale.id} className="overflow-hidden shadow-sm">
              <CardContent className="p-4">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-2">
                    <div className="bg-primary/10 p-2 rounded-lg">
                      <Receipt className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{sale.invoice_number}</p>
                      <div className="flex items-center text-xs text-slate-500 mt-0.5">
                        <Calendar className="w-3 h-3 mr-1" />
                        {format(new Date(sale.created_at), 'dd MMM yyyy, HH:mm')}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-lg text-slate-800">₹{sale.total_amount.toFixed(2)}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-4 text-xs bg-slate-50 p-2 rounded-lg">
                  <div className="flex items-center gap-1.5 flex-1">
                    <CreditCard className="w-3.5 h-3.5 text-slate-400" />
                    <span className="font-medium text-slate-700 capitalize">{sale.payment_method.toLowerCase()}</span>
                  </div>
                  <div className="flex items-center gap-1.5 flex-1 border-l border-slate-200 pl-4">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    <span className="text-slate-600 truncate">{sale.created_by_profile?.full_name?.split(' ')[0] || '-'}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
