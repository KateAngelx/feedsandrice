'use client'

import { useCallback } from 'react'
import { useLocalStorage } from './use-local-storage'
import { STORAGE_KEYS, generateId } from '@/lib/constants'
import type { Customer, CreditRecord } from '@/lib/types'

export function useCustomers() {
  const { value: customers, setValue: setCustomers, isLoaded } = useLocalStorage<Customer[]>(
    STORAGE_KEYS.CUSTOMERS,
    []
  )

  const { value: creditRecords, setValue: setCreditRecords } = useLocalStorage<CreditRecord[]>(
    STORAGE_KEYS.CREDIT_RECORDS,
    []
  )

  const addCustomer = useCallback((customer: Omit<Customer, 'id' | 'createdAt' | 'creditBalance'>) => {
    const newCustomer: Customer = {
      ...customer,
      id: generateId(),
      creditBalance: 0,
      createdAt: new Date().toISOString(),
    }
    setCustomers((prev) => [...prev, newCustomer])
    return newCustomer
  }, [setCustomers])

  const updateCustomer = useCallback((id: string, updates: Partial<Customer>) => {
    setCustomers((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...updates } : c))
    )
  }, [setCustomers])

  const deleteCustomer = useCallback((id: string) => {
    setCustomers((prev) => prev.filter((c) => c.id !== id))
  }, [setCustomers])

  const getCustomer = useCallback((id: string) => {
    return customers.find((c) => c.id === id)
  }, [customers])

  const addCredit = useCallback((
    customerId: string,
    amount: number,
    transactionId: string,
    recordedBy: string
  ) => {
    const customer = customers.find((c) => c.id === customerId)
    if (!customer) return

    // Update customer credit balance
    setCustomers((prev) =>
      prev.map((c) =>
        c.id === customerId
          ? { ...c, creditBalance: c.creditBalance + amount }
          : c
      )
    )

    // Add credit record
    const record: CreditRecord = {
      id: generateId(),
      customerId,
      customerName: customer.name,
      transactionId,
      amount,
      type: 'credit',
      createdAt: new Date().toISOString(),
      recordedBy,
    }
    setCreditRecords((prev) => [...prev, record])
  }, [customers, setCustomers, setCreditRecords])

  const recordPayment = useCallback((
    customerId: string,
    amount: number,
    notes: string,
    recordedBy: string
  ) => {
    const customer = customers.find((c) => c.id === customerId)
    if (!customer) return

    // Update customer credit balance
    setCustomers((prev) =>
      prev.map((c) =>
        c.id === customerId
          ? { ...c, creditBalance: Math.max(0, c.creditBalance - amount) }
          : c
      )
    )

    // Add payment record
    const record: CreditRecord = {
      id: generateId(),
      customerId,
      customerName: customer.name,
      amount,
      type: 'payment',
      notes,
      createdAt: new Date().toISOString(),
      recordedBy,
    }
    setCreditRecords((prev) => [...prev, record])
  }, [customers, setCustomers, setCreditRecords])

  const getCustomerCreditHistory = useCallback((customerId: string) => {
    return creditRecords.filter((r) => r.customerId === customerId)
  }, [creditRecords])

  const getCustomersWithCredit = useCallback(() => {
    return customers.filter((c) => c.creditBalance > 0)
  }, [customers])

  return {
    customers,
    setCustomers,
    creditRecords,
    setCreditRecords,
    addCustomer,
    updateCustomer,
    deleteCustomer,
    getCustomer,
    addCredit,
    recordPayment,
    getCustomerCreditHistory,
    getCustomersWithCredit,
    isLoaded,
  }
}
