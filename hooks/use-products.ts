'use client'

import { useCallback } from 'react'
import { useLocalStorage } from './use-local-storage'
import { STORAGE_KEYS, generateId } from '@/lib/constants'
import type { Product } from '@/lib/types'

export function useProducts() {
  const { value: products, setValue: setProducts, isLoaded } = useLocalStorage<Product[]>(
    STORAGE_KEYS.PRODUCTS,
    []
  )

  const addProduct = useCallback((product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newProduct: Product = {
      ...product,
      id: generateId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    setProducts((prev) => [...prev, newProduct])
    return newProduct
  }, [setProducts])

  const updateProduct = useCallback((id: string, updates: Partial<Product>) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === id
          ? { ...p, ...updates, updatedAt: new Date().toISOString() }
          : p
      )
    )
  }, [setProducts])

  const deleteProduct = useCallback((id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id))
  }, [setProducts])

  const adjustStock = useCallback((id: string, quantity: number) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === id
          ? { ...p, stock: Math.max(0, p.stock + quantity), updatedAt: new Date().toISOString() }
          : p
      )
    )
  }, [setProducts])

  const approveProduct = useCallback((id: string, approvedBy: string) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === id
          ? { ...p, isApproved: true, approvedBy, updatedAt: new Date().toISOString() }
          : p
      )
    )
  }, [setProducts])

  const rejectProduct = useCallback((id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id))
  }, [setProducts])

  const getProduct = useCallback((id: string) => {
    return products.find((p) => p.id === id)
  }, [products])

  const getLowStockProducts = useCallback(() => {
    return products.filter((p) => p.stock <= p.lowStockThreshold && p.isApproved)
  }, [products])

  const getProductsByCategory = useCallback((category: Product['category']) => {
    return products.filter((p) => p.category === category)
  }, [products])

  const getApprovedProducts = useCallback(() => {
    return products.filter((p) => p.isApproved)
  }, [products])

  const getPendingProducts = useCallback(() => {
    return products.filter((p) => !p.isApproved)
  }, [products])

  return {
    products,
    setProducts,
    addProduct,
    updateProduct,
    deleteProduct,
    adjustStock,
    approveProduct,
    rejectProduct,
    getProduct,
    getLowStockProducts,
    getProductsByCategory,
    getApprovedProducts,
    getPendingProducts,
    isLoaded,
  }
}
