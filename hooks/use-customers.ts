'use client'

import useSWR from 'swr'
import { useCallback } from 'react'

interface Customer {
  id: string
  name: string
  email: string
  phone?: string
  address?: string
  city?: string
  state?: string
  zipCode?: string
  country?: string
  creditLimit: number
  createdAt: string
  updatedAt: string
}

interface CreditRecord {
  id: string
  customerId: string
  amount: number
  type: string
  description?: string
  createdAt: string
}

const fetcher = (url: string) => fetch(url).then(res => res.json())

export function useCustomers() {
  const { data: customers = [], mutate: refreshCustomers, isLoading } = useSWR<Customer[]>(
    '/api/customers',
    fetcher,
    { revalidateOnFocus: false }
  )

  const { data: creditRecords = [], mutate: refreshCreditRecords } = useSWR<CreditRecord[]>(
    '/api/credit-records',
    fetcher,
    { revalidateOnFocus: false }
  )

  const addCustomer = useCallback(async (customer: Omit<Customer, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const response = await fetch('/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(customer),
      })
      const newCustomer = await response.json()
      await refreshCustomers()
      return newCustomer
    } catch (error) {
      console.error('Error adding customer:', error)
      throw error
    }
  }, [refreshCustomers])

  const updateCustomer = useCallback(async (id: string, updates: Partial<Customer>) => {
    try {
      const response = await fetch(`/api/customers/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      })
      const updated = await response.json()
      await refreshCustomers()
      return updated
    } catch (error) {
      console.error('Error updating customer:', error)
      throw error
    }
  }, [refreshCustomers])

  const deleteCustomer = useCallback(async (id: string) => {
    try {
      await fetch(`/api/customers/${id}`, { method: 'DELETE' })
      await refreshCustomers()
    } catch (error) {
      console.error('Error deleting customer:', error)
      throw error
    }
  }, [refreshCustomers])

  const getCustomer = useCallback((id: string) => {
    return customers.find(c => c.id === id)
  }, [customers])

  const addCredit = useCallback(async (customerId: string, amount: number) => {
    try {
      const response = await fetch('/api/credit-records', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerId,
          amount,
          type: 'purchase',
        }),
      })
      const record = await response.json()
      await refreshCreditRecords()
      return record
    } catch (error) {
      console.error('Error adding credit:', error)
      throw error
    }
  }, [refreshCreditRecords])

  const recordPayment = useCallback(async (customerId: string, amount: number, description?: string) => {
    try {
      const response = await fetch('/api/credit-records', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerId,
          amount,
          type: 'payment',
          description,
        }),
      })
      const record = await response.json()
      await refreshCreditRecords()
      return record
    } catch (error) {
      console.error('Error recording payment:', error)
      throw error
    }
  }, [refreshCreditRecords])

  const getCustomerCreditHistory = useCallback((customerId: string) => {
    return creditRecords.filter(r => r.customerId === customerId)
  }, [creditRecords])

  const getCustomersWithCredit = useCallback(() => {
    return customers.filter(c => c.creditLimit > 0)
  }, [customers])

  return {
    customers,
    refreshCustomers,
    creditRecords,
    refreshCreditRecords,
    addCustomer,
    updateCustomer,
    deleteCustomer,
    getCustomer,
    addCredit,
    recordPayment,
    getCustomerCreditHistory,
    getCustomersWithCredit,
    isLoaded: !isLoading,
  }
}
