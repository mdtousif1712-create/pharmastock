'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { 
  LayoutDashboard, 
  Pill, 
  ShoppingCart, 
  Truck, 
  BarChart3, 
  Settings,
  Menu,
} from 'lucide-react'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { useState } from 'react'
import { motion } from 'framer-motion'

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
    label: 'Sales',
    icon: ShoppingCart,
    href: '/dashboard/sales',
  },
  {
    label: 'Suppliers',
    icon: Truck,
    href: '/dashboard/suppliers',
  },
  {
    label: 'Reports',
    icon: BarChart3,
    href: '/dashboard/reports',
  },
  {
    label: 'Settings',
    icon: Settings,
    href: '/dashboard/settings',
  },
]

export function Sidebar() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  return (
    <>
      {/* Mobile Sidebar */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger render={<Button variant="ghost" size="icon" className="md:hidden absolute top-4 left-4 z-40 bg-background/50 backdrop-blur-md" />}>
          <Menu className="h-5 w-5" />
        </SheetTrigger>
        <SheetContent side="left" className="p-0 w-72 glass border-r border-border/50">
          <div className="px-6 py-6 flex items-center mb-4">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center mr-3 shadow-lg shadow-primary/30">
              <Pill className="h-4 w-4 text-white" />
            </div>
            <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70 tracking-tight">
              PharmaStock
            </h1>
          </div>
          <div className="space-y-2 py-4">
            {routes.map((route) => {
              const isActive = pathname === route.href || (pathname.startsWith(route.href) && route.href !== '/dashboard')
              return (
                <Link
                  key={route.href}
                  href={route.href}
                  onClick={() => setOpen(false)}
                  className="block relative"
                >
                  <div className={cn(
                    "flex items-center px-4 py-3 mx-3 rounded-lg transition-all duration-200 group text-sm font-medium",
                    isActive 
                      ? "text-primary bg-primary/10 shadow-sm" 
                      : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                  )}>
                    <route.icon className={cn("h-5 w-5 mr-3 transition-colors", isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground")} />
                    {route.label}
                  </div>
                  {isActive && (
                    <motion.div
                      layoutId="active-indicator-mobile"
                      className="absolute left-0 top-1 bottom-1 w-1 bg-primary rounded-r-md shadow-[0_0_8px_rgba(99,102,241,0.6)]"
                      initial={false}
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    />
                  )}
                </Link>
              )
            })}
          </div>
        </SheetContent>
      </Sheet>

      {/* Desktop Sidebar */}
      <div className="hidden md:flex h-screen w-64 flex-col fixed inset-y-0 z-50 glass border-r border-border/40 shadow-xl shadow-black/5">
        <div className="px-6 py-8 flex items-center">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-indigo-500 flex items-center justify-center mr-3 shadow-lg shadow-primary/40 ring-1 ring-primary/20">
            <Pill className="h-4 w-4 text-white" />
          </div>
          <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-foreground to-muted-foreground tracking-tight">
            PharmaStock
          </h1>
        </div>
        <div className="flex-1 overflow-y-auto overflow-x-hidden">
          <div className="space-y-2 py-4">
            {routes.map((route) => {
              const isActive = pathname === route.href || (pathname.startsWith(route.href) && route.href !== '/dashboard')
              return (
                <Link
                  key={route.href}
                  href={route.href}
                  onClick={() => setOpen(false)}
                  className="block relative"
                >
                  <div className={cn(
                    "flex items-center px-4 py-3 mx-3 rounded-lg transition-all duration-200 group text-sm font-medium",
                    isActive 
                      ? "text-primary bg-primary/10 shadow-sm" 
                      : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                  )}>
                    <route.icon className={cn("h-5 w-5 mr-3 transition-colors", isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground")} />
                    {route.label}
                  </div>
                  {isActive && (
                    <motion.div
                      layoutId="active-indicator-desktop"
                      className="absolute left-0 top-1 bottom-1 w-1 bg-primary rounded-r-md shadow-[0_0_8px_rgba(99,102,241,0.6)]"
                      initial={false}
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    />
                  )}
                </Link>
              )
            })}
          </div>
        </div>
      </div>
    </>
  )
}
