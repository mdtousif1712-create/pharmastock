'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { headers } from 'next/headers'
import { z } from 'zod'
import { createClient } from '@/utils/supabase/server'

async function getRequestOrigin() {
  const headerList = await headers()
  const originHeader = headerList.get('origin')
  if (originHeader) return originHeader

  const host = headerList.get('x-forwarded-host') || headerList.get('host')
  const proto = headerList.get('x-forwarded-proto') || 'https'
  if (host) return `${proto}://${host}`

  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`
  return 'http://localhost:3000'
}

const signupSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required.'),
  email: z.string().trim().toLowerCase().email('Invalid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
  clinicName: z.string().trim().min(2, 'Clinic / Pharmacy Name is required.'),
})

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Invalid email address.'),
  password: z.string().min(1, 'Password is required.'),
})

export async function signup(formData: FormData) {
  const rawInput = {
    fullName: String(formData.get('fullName') ?? ''),
    email: String(formData.get('email') ?? ''),
    password: String(formData.get('password') ?? ''),
    clinicName: String(formData.get('clinicName') ?? ''),
  }

  const parsed = signupSchema.safeParse(rawInput)
  if (!parsed.success) {
    return { error: parsed.error.errors[0].message }
  }

  const { fullName, email, password, clinicName } = parsed.data

  try {
    const supabase = await createClient()
    const origin = await getRequestOrigin()

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${origin}/auth/callback`,
        data: {
          full_name: fullName,
          clinic_name: clinicName,
        },
      },
    })

    if (error) {
      return { error: error.message }
    }

    if (!data.user) {
      return { error: 'Unable to create account. Please try again.' }
    }

    // Supabase returns empty identities when an account with this email already exists and confirmation is enabled.
    if (Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      return { error: 'An account with this email already exists.' }
    }

    // When a session is active immediately (email confirmation disabled), ensure profile & org exist.
    if (data.session) {
      const { error: profileErr } = await supabase.from('profiles').upsert(
        { id: data.user.id, email, full_name: fullName },
        { onConflict: 'id', ignoreDuplicates: true }
      )
      if (profileErr) {
        console.error('Signup profile upsert error:', profileErr)
        return { error: 'Account created, but failed to initialize user profile. Check database schema.' }
      }

      const { data: existingOrg } = await supabase
        .from('organizations')
        .select('id')
        .eq('owner_id', data.user.id)
        .maybeSingle()

      if (!existingOrg) {
        const { error: orgErr } = await supabase.from('organizations').insert({
          name: clinicName,
          owner_id: data.user.id,
        })
        if (orgErr) {
          console.error('Signup organization insert error:', orgErr)
          return { error: 'Account created, but failed to create clinic organization.' }
        }
      }

      revalidatePath('/dashboard', 'layout')
      return { success: true, requiresEmailConfirmation: false }
    }

    return { success: true, requiresEmailConfirmation: true }
  } catch (error: unknown) {
    console.error('Signup error:', error)
    const message = error instanceof Error ? error.message : ''
    return {
      error: message.includes('Missing NEXT_PUBLIC_SUPABASE')
        ? message
        : 'Unable to connect to Supabase. Please check your configuration.',
    }
  }
}

export async function login(formData: FormData) {
  const rawInput = {
    email: String(formData.get('email') ?? ''),
    password: String(formData.get('password') ?? ''),
  }

  const parsed = loginSchema.safeParse(rawInput)
  if (!parsed.success) {
    return { error: parsed.error.errors[0].message }
  }

  const { email, password } = parsed.data

  try {
    const supabase = await createClient()
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      return { error: error.message }
    }

    // Ensure profile and organization exist if user signed up before DB trigger or via email link
    if (data.user) {
      const fullName =
        (data.user.user_metadata?.full_name as string | undefined)?.trim() ||
        email.split('@')[0]
      const clinicName =
        (data.user.user_metadata?.clinic_name as string | undefined)?.trim() ||
        'My Pharmacy'

      await supabase.from('profiles').upsert(
        { id: data.user.id, email, full_name: fullName },
        { onConflict: 'id', ignoreDuplicates: true }
      )

      const { data: existingOrg } = await supabase
        .from('organizations')
        .select('id')
        .eq('owner_id', data.user.id)
        .maybeSingle()

      if (!existingOrg) {
        await supabase.from('organizations').insert({
          name: clinicName,
          owner_id: data.user.id,
        })
      }
    }

    revalidatePath('/dashboard', 'layout')
    return { success: true }
  } catch (error: unknown) {
    console.error('Login error:', error)
    const message = error instanceof Error ? error.message : ''
    return {
      error: message.includes('Missing NEXT_PUBLIC_SUPABASE')
        ? message
        : 'Unable to login right now. Please try again.',
    }
  }
}

export async function logout() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  revalidatePath('/dashboard', 'layout')
  redirect('/login')
}
