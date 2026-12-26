// This account has a display preference. Payments and access stay on the server.
const PERSONAL_ACCESS_LABEL_ACCOUNT_ID = 16

export function usesPersonalAccessLabel(user: {id: number; role: string} | null) {
  return user?.id === PERSONAL_ACCESS_LABEL_ACCOUNT_ID && user.role === 'admin'
}
