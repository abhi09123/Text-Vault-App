// Run this in browser console after payment to activate Pro
import { activateProPlan } from './src/lib/fixProfile'

// Get current user
const user = (await supabase.auth.getUser()).data.user

// Activate Pro plan
await activateProPlan(user.id, 'monthly')

// Reload page
window.location.reload()

console.log('Pro plan activated!')