'use client'

import { useState, useEffect, useCallback, type ReactNode } from 'react'
import { AuthContext } from '@/hooks/use-auth'
import { useLocalStorage } from '@/hooks/use-local-storage'
import { STORAGE_KEYS } from '@/lib/constants'
import type { User } from '@/lib/types'
import { seedUsers, seedProducts, seedCustomers } from '@/lib/seed-data'

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const { value: users, setValue: setUsers, isLoaded: usersLoaded } = useLocalStorage<User[]>(
    STORAGE_KEYS.USERS,
    []
  )
  const { value: currentUser, setValue: setCurrentUser, isLoaded: userLoaded } = useLocalStorage<User | null>(
    STORAGE_KEYS.CURRENT_USER,
    null
  )
  const { value: initialized, setValue: setInitialized, isLoaded: initLoaded } = useLocalStorage<boolean>(
    STORAGE_KEYS.INITIALIZED,
    false
  )
  const { setValue: setProducts } = useLocalStorage(STORAGE_KEYS.PRODUCTS, [])
  const { setValue: setCustomers } = useLocalStorage(STORAGE_KEYS.CUSTOMERS, [])

  const [isLoading, setIsLoading] = useState(true)

  // Initialize seed data on first load
  useEffect(() => {
    if (!usersLoaded || !initLoaded) return

    if (!initialized) {
      setUsers(seedUsers)
      setProducts(seedProducts)
      setCustomers(seedCustomers)
      setInitialized(true)
    }
    setIsLoading(false)
  }, [usersLoaded, initLoaded, initialized, setUsers, setProducts, setCustomers, setInitialized])

  const login = useCallback(async (username: string, password: string): Promise<boolean> => {
    const user = users.find(
      (u) => u.username === username && u.password === password
    )
    if (user) {
      setCurrentUser(user)
      return true
    }
    return false
  }, [users, setCurrentUser])

  const logout = useCallback(() => {
    setCurrentUser(null)
  }, [setCurrentUser])

  const isAdmin = currentUser?.role === 'admin'

  return (
    <AuthContext.Provider
      value={{
        user: currentUser,
        isLoading: isLoading || !userLoaded,
        login,
        logout,
        isAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
