'use client'

import useSWR from 'swr'
import { useCallback } from 'react'

interface Transaction {
  id: string
  type: string
  amount: number
  quantity?: number
  notes?: string
  customerId?: string
  productId?: string
  createdAt: string
  updatedAt: string
}

const fetcher = (url: string) => fetch(url).then(res => res.json())

export function useTransactions() {
  const { data: transactions = [], mutate: refreshTransactions, isLoading } = useSWR<Transaction[]>(
    '/api/transactions',
    fetcher,
    { revalidateOnFocus: false }
  )

  const addTransaction = useCallback(async (transaction: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const response = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(transaction),
      })
      const newTransaction = await response.json()
      await refreshTransactions()
      return newTransaction
    } catch (error) {
      console.error('Error adding transaction:', error)
      throw error
    }
  }, [refreshTransactions])

  const getTransaction = useCallback((id: string) => {
    return transactions.find(t => t.id === id)
  }, [transactions])

  const getTransactionsByDate = useCallback((startDate: Date, endDate: Date) => {
    return transactions.filter(t => {
      const date = new Date(t.createdAt)
      return date >= startDate && date <= endDate
    })
  }, [transactions])

  const getTransactionsByCustomer = useCallback((customerId: string) => {
    return transactions.filter(t => t.customerId === customerId)
  }, [transactions])

  const getTransactionsByType = useCallback((type: string) => {
    return transactions.filter(t => t.type === type)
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
    return todayTx.reduce((sum, t) => sum + t.amount, 0)
  }, [getTodayTransactions])

  return {
    transactions,
    refreshTransactions,
    addTransaction,
    getTransaction,
    getTransactionsByDate,
    getTransactionsByCustomer,
    getTransactionsByType,
    getTodayTransactions,
    getTodaySales,
    isLoaded: !isLoading,
  }
}
