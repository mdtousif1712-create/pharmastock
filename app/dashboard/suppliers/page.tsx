import { getSuppliers } from '@/services/supplier-service'
import { AddSupplierSheet } from '@/components/suppliers/add-supplier-sheet'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Search, Building2, Phone, Mail, Package } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'

export default async function SuppliersPage() {
  const suppliers = await getSuppliers()

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Suppliers</h1>
          <p className="text-muted-foreground">Manage your supplier directory.</p>
        </div>
        <AddSupplierSheet />
      </div>

      <div className="flex items-center gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input 
            type="search" 
            placeholder="Search suppliers..." 
            className="pl-8" 
          />
        </div>
      </div>

      {/* Desktop Table View */}
      <div className="hidden md:block border rounded-md bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Supplier Name</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Email</TableHead>
              <TableHead className="text-right">Medicines Supplied</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {suppliers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="h-24 text-center">
                  No suppliers found. Add your first supplier.
                </TableCell>
              </TableRow>
            ) : (
              suppliers.map((supplier) => (
                <TableRow key={supplier.id}>
                  <TableCell className="font-medium text-primary hover:underline">
                    {/* Link to supplier details in the future */}
                    {supplier.name}
                  </TableCell>
                  <TableCell>{supplier.phone || '-'}</TableCell>
                  <TableCell>{supplier.email || '-'}</TableCell>
                  <TableCell className="text-right">
                    {/* Access count from PostgREST array format */}
                    {supplier.medicines?.[0]?.count || 0}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Mobile Card View */}
      <div className="md:hidden flex flex-col gap-3">
        {suppliers.length === 0 ? (
          <Card className="bg-slate-50 border-dashed">
            <CardContent className="p-6 text-center text-sm text-slate-500">
              No suppliers found. Add your first supplier.
            </CardContent>
          </Card>
        ) : (
          suppliers.map((supplier) => (
            <Card key={supplier.id} className="overflow-hidden shadow-sm">
              <CardContent className="p-4">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-2">
                    <div className="bg-primary/10 p-2 rounded-lg">
                      <Building2 className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{supplier.name}</p>
                    </div>
                  </div>
                  <div className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1">
                    <Package className="w-3 h-3" />
                    {supplier.medicines?.[0]?.count || 0} items
                  </div>
                </div>
                
                <div className="flex flex-col gap-2 text-xs bg-slate-50 p-3 rounded-lg">
                  <div className="flex items-center gap-2 text-slate-600">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    {supplier.phone ? <a href={`tel:${supplier.phone}`}>{supplier.phone}</a> : '-'}
                  </div>
                  <div className="flex items-center gap-2 text-slate-600">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    {supplier.email ? <a href={`mailto:${supplier.email}`}>{supplier.email}</a> : '-'}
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
