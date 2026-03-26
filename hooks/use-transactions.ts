'use client'

import { useCallback } from 'react'
import { useLocalStorage } from './use-local-storage'
import { STORAGE_KEYS, generateId } from '@/lib/constants'
import type { Transaction } from '@/lib/types'

export function useTransactions() {
  const { value: transactions, setValue: setTransactions, isLoaded } = useLocalStorage<Transaction[]>(
    STORAGE_KEYS.TRANSACTIONS,
    []
  )

  const addTransaction = useCallback((
    transaction: Omit<Transaction, 'id' | 'createdAt'>
  ) => {
    const newTransaction: Transaction = {
      ...transaction,
      id: generateId(),
      createdAt: new Date().toISOString(),
    }
    setTransactions((prev) => [newTransaction, ...prev])
    return newTransaction
  }, [setTransactions])

  const getTransaction = useCallback((id: string) => {
    return transactions.find((t) => t.id === id)
  }, [transactions])

  const getTransactionsByDate = useCallback((startDate: Date, endDate: Date) => {
    return transactions.filter((t) => {
      const date = new Date(t.createdAt)
      return date >= startDate && date <= endDate
    })
  }, [transactions])

  const getTransactionsByCustomer = useCallback((customerId: string) => {
    return transactions.filter((t) => t.customerId === customerId)
  }, [transactions])

  const getTransactionsByPaymentMethod = useCallback((method: 'cash' | 'credit') => {
    return transactions.filter((t) => t.paymentMethod === method)
  }, [transactions])

  const getTodayTransactions = useCallback(() => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)
    return getTransactionsByDate(today, tomorrow)
  }, [getTransactionsByDate])

  const getTodaySales = useCallback(() => {
    const todayTx = getTodayTransactions()
    return todayTx.reduce((sum, t) => sum + t.total, 0)
  }, [getTodayTransactions])

  return {
    transactions,
    setTransactions,
    addTransaction,
    getTransaction,
    getTransactionsByDate,
    getTransactionsByCustomer,
    getTransactionsByPaymentMethod,
    getTodayTransactions,
    getTodaySales,
    isLoaded,
  }
}
