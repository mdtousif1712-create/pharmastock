import { Sidebar } from '@/components/layout/sidebar'
import { BottomNav } from '@/components/layout/bottom-nav'
import { getUserProfileAndOrg } from '@/services/user-service'
import { redirect } from 'next/navigation'
import { LogoutButton } from '@/components/auth/logout-button'
import { Pill, Bell } from 'lucide-react'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { user, profile, organization } = await getUserProfileAndOrg()

  if (!user || !profile || !organization) {
    redirect('/login')
  }

  return (
    <div className="h-full relative bg-slate-50 min-h-screen">
      {/* Desktop Sidebar (hidden on mobile) */}
      <Sidebar />
      
      <main className="md:pl-64 h-full pb-20 md:pb-0">
        {/* Desktop Header */}
        <div className="hidden md:flex items-center justify-between p-4 border-b border-border/40 glass sticky top-0 z-30">
          <div className="flex items-center gap-4 ml-auto">
            <div className="text-right">
              <p className="text-sm font-semibold tracking-tight">{organization.name}</p>
              <p className="text-xs text-muted-foreground font-medium">{profile.full_name}</p>
            </div>
            <LogoutButton />
          </div>
        </div>

        {/* Mobile Header */}
        <div className="md:hidden flex items-center justify-between p-4 sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-100 shadow-sm">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Pill className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-800 leading-tight">PharmaStock <span className="text-[10px] bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded uppercase ml-1">Rx</span></h1>
              <p className="text-xs text-slate-500 font-medium">{organization.name}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Bell className="h-5 w-5 text-slate-600" />
              <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-red-500 text-[8px] font-bold text-white border border-white">
                3
              </span>
            </div>
            <div className="w-8 h-8 rounded-full bg-slate-200 overflow-hidden border border-slate-200">
              <img src={`https://api.dicebear.com/7.x/notionists/svg?seed=${profile.full_name}`} alt="Profile" className="w-full h-full object-cover" />
            </div>
          </div>
        </div>

        <div className="p-4 md:p-8 max-w-7xl mx-auto min-h-[calc(100vh-73px)]">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <BottomNav />
    </div>
  )
}
