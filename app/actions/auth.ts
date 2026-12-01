'use server'

import connectToDatabase from '@/lib/db'
import { User, Organization } from '@/lib/models'
import bcrypt from 'bcryptjs'
import { z } from 'zod'

const signupSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required.'),
  email: z.string().trim().toLowerCase().email('Invalid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
  clinicName: z.string().trim().min(2, 'Clinic / Pharmacy Name is required.'),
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
    await connectToDatabase()
  } catch (error) {
    console.error('Signup database connection error:', error)
    return { error: 'Unable to connect to the database. Please check your database configuration.' }
  }

  try {
    const existingUser = await User.findOne({ email })
    if (existingUser) {
      return { error: 'An account with this email already exists.' }
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const user = await User.create({
      fullName,
      email,
      password: hashedPassword,
    })

    try {
      await Organization.create({
        name: clinicName,
        ownerId: user._id,
      })
    } catch (orgError) {
      await User.findByIdAndDelete(user._id).catch(() => {})
      throw orgError
    }

    return { success: true }
  } catch (error: any) {
    if (error?.code === 11000) {
      return { error: 'An account with this email already exists.' }
    }
    console.error('Signup error:', error)
    return { error: 'An error occurred during signup.' }
  }
}
