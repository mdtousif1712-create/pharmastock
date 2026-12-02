'use client'

import { useState, useEffect } from 'react'
import { Button, buttonVariants } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Search, Printer, ScanBarcode, Pill, Plus, Minus, Package, ShoppingBag, Banknote, CreditCard, QrCode, ChevronUp } from 'lucide-react'
import { createClient } from '@/utils/supabase/client'
import { createSale } from '@/app/actions/sales'
import { useToast } from '@/hooks/use-toast'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { cn } from '@/lib/utils'

interface MedicineOption {
  id: string
  name: string
  quantity: number
  selling_price: number
}

interface CartItem {
  medicineId: string
  name: string
  quantity: number
  maxQuantity: number
  unitPrice: number
  totalPrice: number
}

export default function NewSalePage() {
  const [searchTerm, setSearchTerm] = useState('')
  const [medicines, setMedicines] = useState<MedicineOption[]>([])
  const [cart, setCart] = useState<CartItem[]>([])
  const [paymentMethod, setPaymentMethod] = useState('UPI')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const { toast } = useToast()
  const router = useRouter()

  useEffect(() => {
    let active = true

    async function search() {
      const cleanTerm = searchTerm.trim().replace(/[,%()]/g, '')
      if (cleanTerm.length < 2) {
        setMedicines([])
        return
      }

      const supabase = createClient()
      const { data } = await supabase
        .from('medicines')
        .select('id, name, quantity, selling_price')
        .gt('quantity', 0)
        .ilike('name', `%${cleanTerm}%`)
        .limit(10)

      if (active && data) {
        setMedicines(
          data.map((m) => ({
            id: m.id,
            name: m.name,
            quantity: Number(m.quantity),
            selling_price: Number(m.selling_price),
          }))
        )
      }
    }

    const timer = setTimeout(search, 150)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [searchTerm])

  const addToCart = (med: MedicineOption) => {
    const existing = cart.find(item => item.medicineId === med.id)
    if (existing) {
      if (existing.quantity >= med.quantity) {
        toast({ title: 'Stock limit reached', variant: 'destructive' })
        return
      }
      setCart(cart.map(item => 
        item.medicineId === med.id 
          ? { ...item, quantity: item.quantity + 1, totalPrice: (item.quantity + 1) * item.unitPrice }
          : item
      ))
    } else {
      setCart([...cart, {
        medicineId: med.id,
        name: med.name,
        quantity: 1,
        maxQuantity: med.quantity,
        unitPrice: med.selling_price,
        totalPrice: med.selling_price
      }])
    }
    setSearchTerm('')
    setMedicines([])
    setCartOpen(true) // auto open cart on mobile when item added
  }

  const updateQuantity = (id: string, qty: number) => {
    if (qty < 1) {
      removeFromCart(id)
      return
    }
    setCart(cart.map(item => {
      if (item.medicineId === id) {
        if (qty > item.maxQuantity) {
          toast({ title: `Only ${item.maxQuantity} units available`, variant: 'destructive' })
          return item
        }
        return { ...item, quantity: qty, totalPrice: qty * item.unitPrice }
      }
      return item
    }))
  }

  const removeFromCart = (id: string) => {
    setCart(cart.filter(item => item.medicineId !== id))
    if (cart.length === 1) setCartOpen(false)
  }

  const subtotal = cart.reduce((sum, item) => sum + item.totalPrice, 0)
  const gst = subtotal * 0.05 // Mock 5% GST calculation for display
  const total = subtotal

  const handleCompleteSale = async () => {
    if (cart.length === 0) return
    setIsSubmitting(true)
    
    const result = await createSale(cart, paymentMethod, total)
    
    setIsSubmitting(false)
    
    if (result.error) {
      toast({ title: 'Error', description: result.error, variant: 'destructive' })
    } else {
      toast({ title: 'Success', description: 'Sale completed successfully.' })
      router.push('/dashboard/sales')
    }
  }

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] md:h-[calc(100vh-73px)] pb-16 md:pb-0 relative animate-in fade-in duration-500 overflow-hidden">
      
      {/* Scrollable Main Area */}
      <div className="flex-1 overflow-y-auto px-4 md:px-0 pt-2 pb-60 md:pb-6 scrollbar-hide">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-800 flex items-center gap-2">
              New Sale / Billing
              <span className="bg-emerald-100 text-emerald-700 text-[9px] font-bold px-1.5 py-0.5 rounded uppercase">Active</span>
            </h1>
            <p className="text-xs text-slate-500 font-medium mt-1">
              Counter 01 • Shift A
            </p>
          </div>
          <Button variant="outline" size="sm" className="h-8 rounded-xl bg-slate-50 text-slate-600 border-slate-200">
            <span className="text-[10px] font-bold uppercase tracking-wider mr-1 text-slate-400">LAST #INV-1042</span>
            <Printer className="w-3.5 h-3.5 text-primary ml-1" />
          </Button>
        </div>

        {/* Search */}
        <div className="flex gap-2 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <Input 
              type="search"
              placeholder="Scan barcode or type medicine..." 
              className="pl-10 h-10 bg-white border-slate-200 shadow-sm rounded-xl text-sm font-medium"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <div className="absolute right-3 top-2.5 bg-slate-100 text-slate-500 text-[9px] font-bold px-1.5 py-0.5 rounded shadow-sm border border-slate-200">
              ⌘K
            </div>
          </div>
          <Button className="h-10 w-10 p-0 shrink-0 bg-primary hover:bg-primary/90 text-white rounded-xl shadow-md shadow-primary/20">
            <ScanBarcode className="w-5 h-5" />
          </Button>
        </div>

        {/* Filters */}
        <div className="flex gap-2 overflow-x-auto pb-1 mb-4 scrollbar-hide -mx-4 px-4 md:mx-0 md:px-0">
          <Button size="sm" className="bg-primary hover:bg-primary/90 text-white rounded-full h-8 px-4 text-xs font-semibold shadow-sm shrink-0">
            Frequent (12)
          </Button>
          <Button variant="ghost" size="sm" className="bg-slate-50 text-slate-600 hover:bg-slate-100 rounded-full h-8 px-4 text-xs font-semibold shrink-0">
            Fever & Pain
          </Button>
          <Button variant="ghost" size="sm" className="bg-slate-50 text-slate-600 hover:bg-slate-100 rounded-full h-8 px-4 text-xs font-semibold shrink-0">
            Antacids
          </Button>
          <Button variant="ghost" size="sm" className="bg-slate-50 text-slate-600 hover:bg-slate-100 rounded-full h-8 px-4 text-xs font-semibold shrink-0">
            Antibiotics
          </Button>
        </div>

        <div className="flex justify-between items-center mb-3">
          <h2 className="text-[10px] font-bold text-slate-400 tracking-widest uppercase">Tap to add items</h2>
          <span className="text-[10px] text-slate-400 font-medium">5 fast picks ready</span>
        </div>

        {/* Medicines List */}
        <div className="space-y-3">
          {medicines.length > 0 ? (
            medicines.map((med) => (
              <Card key={med.id} className="card-shadow border-none bg-white rounded-2xl overflow-hidden cursor-pointer hover:bg-slate-50 transition-colors" onClick={() => addToCart(med)}>
                <CardContent className="p-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 border border-slate-100 flex items-center justify-center shrink-0">
                      <Pill className="w-5 h-5 text-blue-400" />
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-slate-800 flex items-center gap-2">
                        {med.name} <span className="bg-slate-100 text-slate-500 text-[9px] font-bold px-1.5 py-0.5 rounded-md">Strip</span>
                      </h3>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-sm font-bold text-slate-800">₹{med.selling_price.toFixed(2)}</span>
                        <span className="text-[10px] text-slate-500 font-medium">Stock: {med.quantity}</span>
                      </div>
                    </div>
                  </div>
                  <Button size="sm" variant="outline" className="h-8 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-100 font-bold px-3">
                    <Plus className="w-3.5 h-3.5 mr-1" /> Add
                  </Button>
                </CardContent>
              </Card>
            ))
          ) : (
            <>
              {/* Mock Frequent Item 1 */}
              <Card className="card-shadow border-none bg-white rounded-2xl overflow-hidden cursor-not-allowed opacity-70 grayscale">
                <CardContent className="p-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 border border-slate-100 flex items-center justify-center shrink-0">
                      <Pill className="w-5 h-5 text-blue-400" />
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-slate-800 flex items-center gap-2">
                        Dolo 650 <span className="bg-slate-100 text-slate-500 text-[9px] font-bold px-1.5 py-0.5 rounded-md">Strip of 15</span>
                      </h3>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-sm font-bold text-slate-800">₹30</span>
                        <span className="text-[10px] text-slate-500 font-medium">Stock: 42</span>
                      </div>
                    </div>
                  </div>
                  <Button size="sm" variant="outline" className="h-8 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-100 font-bold px-3">
                    <Plus className="w-3.5 h-3.5 mr-1" /> Add
                  </Button>
                </CardContent>
              </Card>
              <div className="text-center py-6">
                <p className="text-xs text-slate-400 font-medium">Search for medicines to add them to cart.</p>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Cart Fixed Bottom Section */}
      <div className={cn(
        "fixed bottom-16 md:bottom-0 left-0 right-0 md:static z-40 bg-white rounded-t-3xl shadow-[0_-8px_30px_rgba(0,0,0,0.08)] border-t border-slate-100 transition-all duration-300 md:shadow-none md:border md:rounded-2xl md:mt-4 flex flex-col max-h-[80vh]",
        cartOpen ? "translate-y-0" : "translate-y-[calc(100%-60px)] md:translate-y-0"
      )}>
        {/* Cart Header (Mobile Toggle) */}
        <div 
          className="h-[60px] bg-blue-50/50 flex items-center justify-between px-5 border-b border-blue-100 cursor-pointer md:cursor-default rounded-t-3xl md:rounded-t-2xl shrink-0"
          onClick={() => setCartOpen(!cartOpen)}
        >
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-sm">
                <ShoppingBag className="w-5 h-5 text-white" />
              </div>
              {cart.length > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white border-2 border-white">
                  {cart.length}
                </span>
              )}
            </div>
            <div>
              <h3 className="font-bold text-sm text-slate-800 flex items-center gap-2">
                Current Sale <span className="text-[10px] font-semibold text-slate-500 bg-white px-1.5 py-0.5 rounded">{cart.length} items</span>
              </h3>
              <p className="text-[10px] text-slate-500 font-medium">Tap to inspect or edit items</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-bold text-lg text-primary">₹{total.toFixed(2)}</span>
            <ChevronUp className={cn("w-5 h-5 text-slate-400 transition-transform md:hidden", cartOpen && "rotate-180")} />
          </div>
        </div>

        {/* Cart Contents */}
        <div className={cn("flex-1 overflow-y-auto px-5 py-4 scrollbar-hide", !cartOpen && "hidden md:block")}>
          {cart.length === 0 ? (
            <div className="text-center py-8">
              <ShoppingBag className="w-8 h-8 text-slate-300 mx-auto mb-3" />
              <p className="text-sm font-medium text-slate-500">Cart is empty</p>
            </div>
          ) : (
            <div className="space-y-4">
              {cart.map((item) => (
                <div key={item.medicineId} className="flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold text-sm text-slate-800">{item.name}</h4>
                    <p className="text-[10px] text-slate-500 font-medium mt-0.5">
                      Qty {item.quantity} × ₹{item.unitPrice} = <span className="font-bold text-slate-700">₹{item.totalPrice}</span>
                    </p>
                  </div>
                  <div className="flex items-center bg-slate-50 border border-slate-200 rounded-lg p-0.5 shadow-sm">
                    <Button variant="ghost" size="icon" className="h-7 w-7 rounded-md text-slate-500 hover:bg-white hover:text-rose-500 hover:shadow-sm transition-all" onClick={() => updateQuantity(item.medicineId, item.quantity - 1)}>
                      <Minus className="h-3 w-3" />
                    </Button>
                    <span className="w-8 text-center text-sm font-bold text-slate-800">{item.quantity}</span>
                    <Button variant="ghost" size="icon" className="h-7 w-7 rounded-md text-slate-500 hover:bg-white hover:text-emerald-500 hover:shadow-sm transition-all" onClick={() => updateQuantity(item.medicineId, item.quantity + 1)}>
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Cart Footer */}
        <div className={cn("px-5 pt-3 pb-5 bg-white border-t border-slate-100 shrink-0", !cartOpen && "hidden md:block")}>
          <div className="flex items-center justify-between bg-slate-50 p-2.5 rounded-xl mb-4 border border-slate-100">
            <div className="text-[10px] font-medium text-slate-500">
              Subtotal: <span className="font-bold text-slate-700">₹{subtotal.toFixed(2)}</span> • 
              GST (incl. 5%): <span className="font-bold text-slate-700">₹{gst.toFixed(2)}</span>
            </div>
            <span className="bg-emerald-100 text-emerald-700 text-[9px] font-bold px-1.5 py-0.5 rounded">Tax Paid</span>
          </div>

          <div className="space-y-2 mb-4">
            <p className="text-[9px] font-bold text-slate-400 tracking-widest uppercase">Payment Mode</p>
            <div className="grid grid-cols-3 gap-2">
              <Button 
                variant="outline" 
                className={cn("h-11 rounded-xl font-bold text-xs shadow-sm transition-all", paymentMethod === 'UPI' ? "bg-primary text-white border-primary" : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50")}
                onClick={() => setPaymentMethod('UPI')}
              >
                <QrCode className={cn("w-3.5 h-3.5 mr-1.5", paymentMethod === 'UPI' ? "text-orange-400" : "text-slate-400")} /> UPI / QR
              </Button>
              <Button 
                variant="outline" 
                className={cn("h-11 rounded-xl font-bold text-xs shadow-sm transition-all", paymentMethod === 'Cash' ? "bg-primary text-white border-primary" : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50")}
                onClick={() => setPaymentMethod('Cash')}
              >
                <Banknote className={cn("w-3.5 h-3.5 mr-1.5", paymentMethod === 'Cash' ? "text-emerald-400" : "text-emerald-500")} /> Cash
              </Button>
              <Button 
                variant="outline" 
                className={cn("h-11 rounded-xl font-bold text-xs shadow-sm transition-all", paymentMethod === 'Card' ? "bg-primary text-white border-primary" : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50")}
                onClick={() => setPaymentMethod('Card')}
              >
                <CreditCard className={cn("w-3.5 h-3.5 mr-1.5", paymentMethod === 'Card' ? "text-blue-400" : "text-blue-500")} /> Card
              </Button>
            </div>
          </div>

          <Button 
            className="w-full h-12 bg-primary hover:bg-primary/90 text-white rounded-xl shadow-lg shadow-primary/20 text-base font-bold" 
            disabled={cart.length === 0 || isSubmitting}
            onClick={handleCompleteSale}
          >
            {isSubmitting ? 'Processing...' : `Complete Sale (₹${total.toFixed(2)})`} 
            {!isSubmitting && <span className="ml-1 font-normal opacity-80">→</span>}
          </Button>
        </div>
      </div>
    </div>
  )
}
