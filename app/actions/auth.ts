'use server'

import { redirect } from 'next/navigation'
import connectToDatabase from '@/lib/db'
import { User, Organization } from '@/lib/models'
import bcrypt from 'bcryptjs'
import { z } from 'zod'

const signupSchema = z.object({
  fullName: z.string().min(2, 'Full name is required.'),
  email: z.string().email('Invalid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
  clinicName: z.string().min(2, 'Clinic / Pharmacy Name is required.'),
})

export async function signup(formData: FormData) {
  const fullName = formData.get('fullName') as string
  const email = formData.get('email') as string
  const password = formData.get('password') as string
  const clinicName = formData.get('clinicName') as string

  const parsed = signupSchema.safeParse({ fullName, email, password, clinicName })
  if (!parsed.success) {
    return { error: parsed.error.errors[0].message }
  }

  await connectToDatabase()

  const existingUser = await User.findOne({ email })
  if (existingUser) {
    return { error: 'An account with this email already exists.' }
  }

  const hashedPassword = await bcrypt.hash(password, 10)

  try {
    const user = await User.create({
      fullName,
      email,
      password: hashedPassword,
    })

    await Organization.create({
      name: clinicName,
      ownerId: user._id,
    })
    
    return { success: true }
  } catch (error: any) {
    console.error('Signup error:', error)
    return { error: 'An error occurred during signup.' }
  }
}
