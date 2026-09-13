'use client'

import { Button } from '@/components/ui/button'
import { LogOut } from 'lucide-react'
import { signOut } from 'next-auth/react'

export function LogoutButton() {
  return (
    <Button 
      variant="outline" 
      size="sm" 
      className="glass hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30 transition-all"
      onClick={() => signOut({ callbackUrl: '/login' })}
    >
      <LogOut className="h-4 w-4 mr-2" />
      Logout
    </Button>
  )
}
