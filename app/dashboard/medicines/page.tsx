import { getMedicines, getMedicineStatus } from '@/services/medicine-service'
import { AddMedicineSheet } from '@/components/medicines/add-medicine-sheet'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { format } from 'date-fns'
import Link from 'next/link'
import { 
  Search, 
  Barcode, 
  Pill, 
  Package, 
  AlertTriangle, 
  MoreVertical,
  Plus,
  ShoppingCart,
  RotateCcw,
  Ban,
  Clock
} from 'lucide-react'
import { cn } from '@/lib/utils'

export default async function MedicinesPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string }>
}) {
  const { search } = await searchParams
  const medicines = await getMedicines(search)

  // Calculate stats
  const totalMedicines = medicines.length
  const totalValue = medicines.reduce((acc, med) => acc + (med.quantity * med.selling_price), 0)
  const lowStockCount = medicines.filter(m => getMedicineStatus(m) === 'Low Stock').length
  const outOfStockCount = medicines.filter(m => getMedicineStatus(m) === 'Out of Stock').length
  const attentionReqCount = lowStockCount + outOfStockCount

  const getStatusInfo = (status: string) => {
    switch (status) {
      case 'Good':
        return { color: 'text-emerald-600', bg: 'bg-emerald-50', dot: 'bg-emerald-500', label: 'In Stock' }
      case 'Low Stock':
        return { color: 'text-orange-600', bg: 'bg-orange-50', dot: 'bg-orange-500', label: 'Low Stock' }
      case 'Out of Stock':
        return { color: 'text-slate-500', bg: 'bg-slate-100', dot: 'bg-slate-400', label: 'Out of Stock' }
      case 'Expiring Soon':
      case 'Expired':
        return { color: 'text-rose-600', bg: 'bg-rose-50', dot: 'bg-rose-500', label: 'Expiring Soon' }
      default:
        return { color: 'text-slate-600', bg: 'bg-slate-50', dot: 'bg-slate-500', label: status }
    }
  }

  return (
    <div className="space-y-6 pb-20 md:pb-6 animate-in fade-in duration-500">
      
      {/* Header */}
      <div className="pt-2 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800">
            Medicines
          </h1>
          <p className="text-xs text-slate-500 font-medium mt-1 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-primary"></span>
            {totalMedicines} medicines registered
          </p>
        </div>
        <AddMedicineSheet />
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white border border-slate-100 rounded-xl p-3 shadow-sm flex flex-col justify-between">
          <span className="text-[10px] font-bold text-slate-400 uppercase">Available Value</span>
          <span className="text-sm font-bold text-slate-800 mt-1">₹{totalValue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
        </div>
        <div className="bg-white border border-slate-100 rounded-xl p-3 shadow-sm flex flex-col justify-between">
          <span className="text-[10px] font-bold text-slate-400 uppercase">Batches Tracked</span>
          <span className="text-sm font-bold text-primary mt-1">{totalMedicines}</span>
        </div>
        <div className="bg-white border border-rose-100 rounded-xl p-3 shadow-sm flex flex-col justify-between">
          <span className="text-[10px] font-bold text-rose-400 uppercase">Attention Req.</span>
          <span className="text-sm font-bold text-rose-600 mt-1">{attentionReqCount} items</span>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="space-y-3 pt-2">
        <div className="relative">
          <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
          <form>
            <Input 
              type="search" 
              name="search"
              placeholder="Search medicine, generic, or barcode" 
              className="pl-10 h-11 bg-white border-slate-200 shadow-sm rounded-xl text-sm font-medium pr-12" 
              defaultValue={search}
            />
          </form>
          <button className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-600">
            <Barcode className="w-4 h-4" />
          </button>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          <Button size="sm" className="bg-primary hover:bg-primary/90 text-white rounded-full h-8 px-4 text-xs font-semibold shadow-sm shrink-0">
            All <span className="ml-1.5 bg-white/20 px-1.5 rounded-md">{totalMedicines}</span>
          </Button>
          <Button variant="outline" size="sm" className="bg-white border-slate-200 text-emerald-600 hover:bg-slate-50 rounded-full h-8 px-4 text-xs font-semibold shadow-sm shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5"></span> In Stock <span className="ml-1.5 bg-slate-100 px-1.5 rounded-md text-slate-500">{totalMedicines - attentionReqCount}</span>
          </Button>
          <Button variant="outline" size="sm" className="bg-white border-slate-200 text-orange-600 hover:bg-slate-50 rounded-full h-8 px-4 text-xs font-semibold shadow-sm shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-orange-500 mr-1.5"></span> Low Stock <span className="ml-1.5 bg-slate-100 px-1.5 rounded-md text-slate-500">{lowStockCount}</span>
          </Button>
        </div>
      </div>

      {/* Medicine Cards */}
      <div className="space-y-4">
        {medicines.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-slate-200">
            <Pill className="w-8 h-8 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-medium text-slate-500">No medicines found</p>
          </div>
        ) : (
          medicines.map((medicine) => {
            const rawStatus = getMedicineStatus(medicine)
            const status = getStatusInfo(rawStatus)
            const isTablet = medicine.name.toLowerCase().includes('tab') || medicine.name.toLowerCase().includes('mg')
            const isSyrup = medicine.name.toLowerCase().includes('syr') || medicine.name.toLowerCase().includes('ml')

            return (
              <Card key={medicine.id} className="card-shadow border-none bg-white rounded-3xl overflow-hidden relative">
                <CardContent className="p-4 space-y-4">
                  
                  {/* Top Row: Icon, Name, Status */}
                  <div className="flex items-start justify-between">
                    <div className="flex gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center shrink-0">
                        {isSyrup ? <Package className="w-5 h-5 text-indigo-400" /> : <Pill className="w-5 h-5 text-blue-400" />}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <Link href={`/dashboard/medicines/${medicine.id}`} className="font-bold text-sm text-slate-800 hover:text-primary transition-colors">
                            {medicine.name}
                          </Link>
                          <span className="bg-slate-100 text-slate-500 text-[9px] font-bold px-1.5 py-0.5 rounded-md">
                            {isTablet ? 'Tablet' : isSyrup ? 'Bottle' : 'Unit'}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-500 font-medium mt-0.5 line-clamp-1">{medicine.generic_name || 'Generic not specified'}</p>
                      </div>
                    </div>
                    <div className={cn("text-[10px] font-bold px-2 py-1 rounded-md flex items-center shrink-0", status.bg, status.color)}>
                      <span className={cn("w-1.5 h-1.5 rounded-full mr-1", status.dot)}></span> {status.label}
                    </div>
                  </div>

                  {/* Batch & Expiry Row */}
                  <div className="flex items-center gap-6 bg-slate-50/50 p-2.5 rounded-xl border border-slate-100">
                    <div className="flex-1">
                      <p className="text-[9px] text-slate-400 font-semibold uppercase tracking-wider mb-0.5">Batch</p>
                      <p className="text-xs font-bold text-slate-700">#{medicine.batch_number}</p>
                    </div>
                    <div className="w-px h-6 bg-slate-200"></div>
                    <div className="flex-1">
                      <p className="text-[9px] text-slate-400 font-semibold uppercase tracking-wider mb-0.5">Exp</p>
                      <p className="text-xs font-bold text-slate-700">{format(new Date(medicine.expiry_date), 'MMM yyyy')}</p>
                    </div>
                  </div>

                  {/* Alert Banner (if needed) */}
                  {rawStatus === 'Low Stock' && (
                    <div className="bg-orange-50 border border-orange-100 rounded-xl p-2.5 flex items-start gap-2">
                      <AlertTriangle className="w-3.5 h-3.5 text-orange-500 shrink-0 mt-0.5" />
                      <p className="text-[10px] text-orange-700 font-medium leading-snug">
                        <span className="font-bold">Below minimum threshold.</span> Auto-reorder suggestion ready.
                      </p>
                    </div>
                  )}
                  {rawStatus === 'Expiring Soon' && (
                    <div className="bg-rose-50 border border-rose-100 rounded-xl p-2.5 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                        <p className="text-[10px] text-rose-700 font-bold leading-snug">
                          Critical expiry approaching
                        </p>
                      </div>
                      <Link href="#" className="text-[10px] font-bold text-rose-600 underline underline-offset-2">Discount Stock</Link>
                    </div>
                  )}

                  {/* Bottom Row: Units, Price, Actions */}
                  <div className="flex items-end justify-between pt-1">
                    <div className="flex gap-6">
                      <div>
                        <p className="text-[9px] text-slate-400 font-semibold uppercase tracking-wider mb-0.5">Available</p>
                        <p className="text-sm font-bold text-slate-800">{medicine.quantity} <span className="text-[10px] text-slate-400 font-medium">units</span></p>
                      </div>
                      <div>
                        <p className="text-[9px] text-slate-400 font-semibold uppercase tracking-wider mb-0.5">Price / unit</p>
                        <p className="text-sm font-bold text-slate-800">₹{medicine.selling_price.toFixed(2)}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {rawStatus === 'Low Stock' ? (
                        <Button size="sm" className="bg-orange-100 hover:bg-orange-200 text-orange-700 rounded-lg shadow-none h-8 text-[11px] font-bold px-3">
                          <ShoppingCart className="w-3 h-3 mr-1.5" /> Reorder
                        </Button>
                      ) : rawStatus === 'Out of Stock' ? (
                        <Button size="sm" className="bg-primary hover:bg-primary/90 text-white rounded-lg shadow-sm h-8 text-[11px] font-bold px-3">
                          <Package className="w-3 h-3 mr-1.5" /> Restock
                        </Button>
                      ) : rawStatus === 'Expiring Soon' ? (
                        <Button size="sm" className="bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg shadow-none h-8 text-[11px] font-bold px-3">
                          <RotateCcw className="w-3 h-3 mr-1.5" /> Return Batch
                        </Button>
                      ) : (
                        <Button size="sm" className="bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200 rounded-lg shadow-none h-8 text-[11px] font-bold px-3">
                          <Plus className="w-3 h-3 mr-1.5" /> Stock
                        </Button>
                      )}
                      
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-slate-600 bg-slate-50 rounded-lg">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                </CardContent>
              </Card>
            )
          })
        )}
      </div>

      {/* Pagination (Mock) */}
      {medicines.length > 0 && (
        <div className="flex items-center justify-between pt-4 pb-2 border-t border-slate-200">
          <p className="text-[10px] font-medium text-slate-500">
            Showing {medicines.length} of {totalMedicines} registered items
          </p>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" className="w-6 h-6 rounded bg-slate-50 text-slate-400" disabled>
              <span className="text-xs">&lt;</span>
            </Button>
            <span className="text-[10px] font-semibold text-slate-700 px-2">Page 1</span>
            <Button variant="ghost" size="icon" className="w-6 h-6 rounded bg-slate-50 text-slate-600">
              <span className="text-xs">&gt;</span>
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
