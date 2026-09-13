import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import connectToDatabase from '@/lib/db'
import { User, Organization } from '@/lib/models'

export async function getUserProfileAndOrg() {
  const session = await getServerSession(authOptions)

  if (!session?.user?.email) {
    return { profile: null, organization: null, user: null }
  }

  await connectToDatabase()

  const user = await User.findOne({ email: session.user.email }).lean()
  if (!user) {
    return { profile: null, organization: null, user: null }
  }

  const organization = await Organization.findOne({ ownerId: user._id }).lean()

  return {
    user: { id: user._id.toString(), email: user.email },
    profile: {
      id: user._id.toString(),
      full_name: user.fullName,
      email: user.email,
    },
    organization: organization ? {
      id: organization._id.toString(),
      name: organization.name,
      owner_id: organization.ownerId.toString(),
    } : null,
  }
}
