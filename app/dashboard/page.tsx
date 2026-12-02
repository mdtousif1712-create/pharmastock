import { getUserProfileAndOrg } from '@/services/user-service'
import { getDashboardStats } from '@/services/dashboard-service'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import Link from 'next/link'
import { format } from 'date-fns'
import { 
  Plus, 
  Receipt, 
  ScanLine, 
  Pill, 
  AlertTriangle, 
  Wallet, 
  CalendarClock, 
  BellRing,
  ShoppingCart,
  TrendingUp,
  Building2,
  Activity
} from 'lucide-react'

export default async function DashboardPage() {
  const [{ profile, organization }, stats] = await Promise.all([
    getUserProfileAndOrg(),
    getDashboardStats(),
  ])
  
  const today = format(new Date(), 'EEEE, d MMM yyyy')

  return (
    <div className="space-y-6 pb-6 animate-in fade-in duration-500">
      
      {/* Header */}
      <div className="pt-2">
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-800 flex items-center gap-2">
          Good morning, {profile?.full_name?.split(' ')[0] || 'Doctor'}
          <span className="text-2xl md:text-3xl origin-bottom-right hover:animate-wave inline-block">👋</span>
        </h1>
        <div className="flex items-center text-sm text-slate-500 mt-1 font-medium">
          <Building2 className="w-3.5 h-3.5 mr-1" />
          {organization?.name}
          <span className="mx-2">•</span>
          <span>{today}</span>
        </div>
      </div>
      
      {/* Quick Actions */}
      <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-hide -mx-4 px-4 md:mx-0 md:px-0">
        <Button className="bg-primary hover:bg-primary/90 text-white rounded-xl shadow-md shadow-primary/20 shrink-0">
          <Plus className="w-4 h-4 mr-2" /> Add Medicine
        </Button>
        <Link href="/dashboard/sales/new">
          <Button variant="outline" className="rounded-xl border-slate-200 shadow-sm shrink-0 bg-white hover:bg-slate-50">
            <Receipt className="w-4 h-4 mr-2 text-slate-500" /> Quick Bill
          </Button>
        </Link>
        <Button variant="outline" className="rounded-xl border-slate-200 shadow-sm shrink-0 bg-white hover:bg-slate-50">
          <ScanLine className="w-4 h-4 mr-2 text-slate-500" /> Scan Stock
        </Button>
      </div>
      
      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Medicines */}
        <Card className="card-shadow border-none shadow-sm bg-white rounded-2xl overflow-hidden">
          <CardContent className="p-4">
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs font-semibold text-slate-500 tracking-wide uppercase">Medicines</span>
              <div className="bg-blue-50 p-1.5 rounded-md">
                <Pill className="w-4 h-4 text-blue-500" />
              </div>
            </div>
            <div className="text-2xl font-bold text-slate-800">{stats.totalMedicines}</div>
            <div className="text-[10px] font-medium text-emerald-600 mt-1 flex items-center">
              <TrendingUp className="w-3 h-3 mr-1" /> +12 this week
            </div>
          </CardContent>
        </Card>

        {/* Low Stock */}
        <Card className="card-shadow border-none shadow-sm bg-white rounded-2xl overflow-hidden">
          <CardContent className="p-4">
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs font-semibold text-slate-500 tracking-wide uppercase">Low Stock</span>
              <div className="bg-orange-50 p-1.5 rounded-md">
                <AlertTriangle className="w-4 h-4 text-orange-500" />
              </div>
            </div>
            <div className="text-2xl font-bold text-slate-800">{stats.lowStockCount}</div>
            <div className="text-[10px] font-medium text-orange-600 mt-1 bg-orange-50 inline-block px-1.5 py-0.5 rounded">
              Needs action
            </div>
          </CardContent>
        </Card>

        {/* Stock Value */}
        <Card className="card-shadow border-none shadow-sm bg-white rounded-2xl overflow-hidden">
          <CardContent className="p-4">
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs font-semibold text-slate-500 tracking-wide uppercase">Stock Value</span>
              <div className="bg-indigo-50 p-1.5 rounded-md">
                <Wallet className="w-4 h-4 text-indigo-500" />
              </div>
            </div>
            <div className="text-2xl font-bold text-slate-800">
              ₹{(stats.stockValue / 1000).toFixed(1)}k
            </div>
            <div className="text-[10px] font-medium text-slate-400 mt-1">
              Asset valuation
            </div>
          </CardContent>
        </Card>

        {/* Expiring Soon */}
        <Card className="card-shadow border-none shadow-sm bg-white rounded-2xl overflow-hidden">
          <CardContent className="p-4">
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs font-semibold text-slate-500 tracking-wide uppercase">Expiring Soon</span>
              <div className="bg-rose-50 p-1.5 rounded-md">
                <CalendarClock className="w-4 h-4 text-rose-500" />
              </div>
            </div>
            <div className="text-2xl font-bold text-slate-800">{stats.expiringSoonCount}</div>
            <div className="text-[10px] font-medium text-rose-600 mt-1 bg-rose-50 inline-block px-1.5 py-0.5 rounded">
              &lt; 90 days
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6 pt-2">
        {/* Sales Overview Column */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-800">Sales Overview</h2>
              <p className="text-xs text-slate-500">Daily dispensary revenue</p>
            </div>
            <div className="flex items-center bg-slate-100 p-1 rounded-lg">
              <button className="px-3 py-1 text-xs font-semibold bg-white shadow-sm rounded-md text-slate-700">7D</button>
              <button className="px-3 py-1 text-xs font-medium text-slate-500">30D</button>
              <button className="px-3 py-1 text-xs font-medium text-slate-500">90D</button>
            </div>
          </div>

          <Card className="card-shadow border-none bg-white rounded-3xl overflow-hidden">
            <CardContent className="p-5">
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="bg-slate-50 rounded-xl p-3">
                  <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Today</p>
                  <p className="text-lg font-bold text-slate-800">₹4,250</p>
                </div>
                <div className="bg-slate-50 rounded-xl p-3">
                  <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">This Week</p>
                  <p className="text-lg font-bold text-slate-800">₹28,400</p>
                </div>
                <div className="bg-slate-50 rounded-xl p-3">
                  <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">This Month</p>
                  <p className="text-lg font-bold text-slate-800">₹1.12L</p>
                </div>
              </div>
              
              <div className="h-40 bg-slate-50 rounded-xl flex items-center justify-center border border-slate-100/50 relative overflow-hidden">
                {/* Mock Chart representation */}
                <div className="absolute bottom-0 w-full h-1/2 bg-gradient-to-t from-primary/20 to-transparent opacity-50" />
                <svg viewBox="0 0 100 40" className="absolute w-full h-full stroke-primary fill-none stroke-[1.5]" preserveAspectRatio="none">
                  <path d="M0 30 Q10 35, 20 25 T40 30 T60 15 T80 20 T100 5" />
                  <circle cx="100" cy="5" r="1.5" className="fill-primary stroke-white stroke-1" />
                </svg>
                <div className="absolute bottom-2 left-0 right-0 flex justify-between px-4 text-[9px] font-semibold text-slate-400">
                  <span>18 Oct</span>
                  <span>20 Oct</span>
                  <span>22 Oct</span>
                  <span>Today</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex items-center justify-between pt-2">
            <h3 className="text-sm font-bold text-slate-800">Recent Sales Stream</h3>
            <Link href="/dashboard/sales" className="text-xs font-semibold text-primary">
              View all sales <span className="ml-0.5">›</span>
            </Link>
          </div>

          <Card className="card-shadow border-none bg-white rounded-3xl overflow-hidden mb-4">
            <CardContent className="p-0">
              {/* Mock sale item 1 */}
              <div className="flex items-center justify-between p-4 border-b border-slate-50 hover:bg-slate-50/50 transition-colors cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
                    <Receipt className="w-5 h-5 text-blue-500" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-slate-800 flex items-center gap-2">
                      #INV-1042
                    </h4>
                    <p className="text-xs text-slate-500">Dolo 650 + ORS (2 items)</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-sm text-slate-800">₹240</p>
                  <div className="flex items-center justify-end gap-1.5 mt-0.5">
                    <span className="text-[9px] font-bold bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded">UPI</span>
                    <span className="text-[10px] text-slate-400">10m ago</span>
                  </div>
                </div>
              </div>
              
              {/* Mock sale item 2 */}
              <div className="flex items-center justify-between p-4 border-b border-slate-50 hover:bg-slate-50/50 transition-colors cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
                    <Receipt className="w-5 h-5 text-blue-500" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-slate-800">#INV-1041</h4>
                    <p className="text-xs text-slate-500">Metformin 500mg</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-sm text-slate-800">₹180</p>
                  <div className="flex items-center justify-end gap-1.5 mt-0.5">
                    <span className="text-[9px] font-bold bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">Cash</span>
                    <span className="text-[10px] text-slate-400">32m ago</span>
                  </div>
                </div>
              </div>

              {/* Mock sale item 3 */}
              <div className="flex items-center justify-between p-4 hover:bg-slate-50/50 transition-colors cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
                    <Receipt className="w-5 h-5 text-blue-500" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-slate-800">#INV-1040</h4>
                    <p className="text-xs text-slate-500">Azithromycin 500</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-sm text-slate-800">₹320</p>
                  <div className="flex items-center justify-end gap-1.5 mt-0.5">
                    <span className="text-[9px] font-bold bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded">Card</span>
                    <span className="text-[10px] text-slate-400">1h ago</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
