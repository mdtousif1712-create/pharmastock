'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { 
  LayoutDashboard, 
  Pill, 
  Zap, 
  ShoppingCart 
} from 'lucide-react'

const routes = [
  {
    label: 'Dashboard',
    icon: LayoutDashboard,
    href: '/dashboard',
  },
  {
    label: 'Medicines',
    icon: Pill,
    href: '/dashboard/medicines',
  },
  {
    label: 'Quick POS',
    icon: Zap,
    href: '/dashboard/sales/new',
  },
  {
    label: 'Sales',
    icon: ShoppingCart,
    href: '/dashboard/sales',
  },
]

export function BottomNav() {
  const pathname = usePathname()

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-white border-t border-slate-200 flex items-center justify-around z-50 px-2 pb-safe shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
      {routes.map((route) => {
        // Precise active matching for POS vs Sales
        const isActive = 
          route.href === '/dashboard/sales' ? pathname === '/dashboard/sales' :
          route.href === '/dashboard/sales/new' ? pathname === '/dashboard/sales/new' :
          route.href === '/dashboard' ? pathname === '/dashboard' :
          pathname.startsWith(route.href)
        
        return (
          <Link
            key={route.href}
            href={route.href}
            className={cn(
              "flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors relative",
              isActive ? "text-primary" : "text-slate-400 hover:text-slate-600"
            )}
          >
            <route.icon className={cn("h-[22px] w-[22px]", isActive && "fill-primary/10 text-primary")} strokeWidth={isActive ? 2.5 : 2} />
            <span className={cn("text-[10px] font-medium tracking-wide", isActive && "font-semibold")}>
              {route.label}
            </span>
          </Link>
        )
      })}
    </div>
  )
}
