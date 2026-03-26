'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { ProductList } from '@/components/inventory/product-list'
import { ProductForm } from '@/components/inventory/product-form'
import { StockAdjustModal } from '@/components/inventory/stock-adjust-modal'
import { useProducts } from '@/hooks/use-products'
import { useAuth } from '@/hooks/use-auth'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { Product } from '@/lib/types'
import { Package, AlertTriangle, Boxes, TrendingUp, Clock } from 'lucide-react'
import { formatCurrency } from '@/lib/constants'

export default function InventoryPage() {
  const { user } = useAuth()
  const { 
    products, 
    addProduct, 
    updateProduct, 
    deleteProduct, 
    adjustStock, 
    approveProduct,
    rejectProduct,
    getLowStockProducts,
    getApprovedProducts,
    getPendingProducts,
  } = useProducts()

  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [adjustingProduct, setAdjustingProduct] = useState<Product | null>(null)

  const lowStockProducts = getLowStockProducts()
  const approvedProducts = getApprovedProducts()
  const pendingProducts = getPendingProducts()
  
  // Calculate inventory value using capital price for accurate cost tracking
  const totalValue = approvedProducts.reduce((sum, p) => sum + p.capitalPrice * p.stock, 0)
  const totalItems = approvedProducts.reduce((sum, p) => sum + p.stock, 0)

  const handleAdd = () => {
    setEditingProduct(null)
    setIsFormOpen(true)
  }

  const handleEdit = (product: Product) => {
    setEditingProduct(product)
    setIsFormOpen(true)
  }

  const handleSubmit = (data: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (editingProduct) {
      updateProduct(editingProduct.id, data)
      toast.success('Product updated', {
        description: `${data.name} has been updated.`,
      })
    } else {
      addProduct(data)
      if (user?.role === 'cashier') {
        toast.success('Product submitted for approval', {
          description: `${data.name} has been submitted. Admin will review it.`,
        })
      } else {
        toast.success('Product added', {
          description: `${data.name} has been added to inventory.`,
        })
      }
    }
    setIsFormOpen(false)
    setEditingProduct(null)
  }

  const handleDelete = (productId: string) => {
    const product = products.find((p) => p.id === productId)
    deleteProduct(productId)
    toast.success('Product deleted', {
      description: `${product?.name} has been removed from inventory.`,
    })
  }

  const handleApprove = (productId: string) => {
    if (!user) return
    const product = products.find((p) => p.id === productId)
    approveProduct(productId, user.id)
    toast.success('Product approved', {
      description: `${product?.name} is now available for sale.`,
    })
  }

  const handleReject = (productId: string) => {
    const product = products.find((p) => p.id === productId)
    rejectProduct(productId)
    toast.success('Product rejected', {
      description: `${product?.name} has been rejected and removed.`,
    })
  }

  const handleAdjustStock = (productId: string, quantity: number) => {
    const product = products.find((p) => p.id === productId)
    adjustStock(productId, quantity)
    toast.success('Stock adjusted', {
      description: `${product?.name} stock has been ${quantity > 0 ? 'increased' : 'decreased'} by ${Math.abs(quantity)}.`,
    })
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Inventory Management</h1>
        <p className="text-muted-foreground">Manage your products and stock levels</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100">
              <Package className="h-5 w-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Active Products</p>
              <p className="text-lg font-bold">{approvedProducts.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
              <Boxes className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Total Stock</p>
              <p className="text-lg font-bold">{totalItems.toLocaleString()}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100">
              <TrendingUp className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Capital Value</p>
              <p className="text-lg font-bold">{formatCurrency(totalValue)}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100">
              <AlertTriangle className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Low Stock</p>
              <div className="flex items-center gap-2">
                <p className="text-lg font-bold">{lowStockProducts.length}</p>
                {lowStockProducts.length > 0 && (
                  <Badge variant="outline" className="border-amber-300 text-amber-600">
                    Alert
                  </Badge>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
        {user?.role === 'admin' && (
          <Card>
            <CardContent className="flex items-center gap-3 p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-100">
                <Clock className="h-5 w-5 text-orange-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Pending Approval</p>
                <div className="flex items-center gap-2">
                  <p className="text-lg font-bold">{pendingProducts.length}</p>
                  {pendingProducts.length > 0 && (
                    <Badge variant="outline" className="border-orange-300 text-orange-600">
                      Review
                    </Badge>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Low Stock Alert */}
      {lowStockProducts.length > 0 && (
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="p-4">
            <div className="mb-2 flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-600" />
              <h3 className="font-semibold text-amber-800">Low Stock Alert</h3>
            </div>
            <p className="mb-3 text-sm text-amber-700">
              The following products are running low on stock:
            </p>
            <div className="flex flex-wrap gap-2">
              {lowStockProducts.map((product) => (
                <Badge key={product.id} variant="outline" className="border-amber-300 bg-amber-50 text-amber-700">
                  {product.name} ({product.stock} {product.unit})
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Product List */}
      <ProductList
        products={products}
        onAdd={handleAdd}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onAdjustStock={(product) => setAdjustingProduct(product)}
        onApprove={handleApprove}
        onReject={handleReject}
        userRole={user?.role || 'cashier'}
      />

      {/* Product Form Modal */}
      <ProductForm
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false)
          setEditingProduct(null)
        }}
        onSubmit={handleSubmit}
        product={editingProduct}
        currentUserId={user?.id || ''}
        userRole={user?.role || 'cashier'}
      />

      {/* Stock Adjust Modal */}
      <StockAdjustModal
        isOpen={!!adjustingProduct}
        onClose={() => setAdjustingProduct(null)}
        product={adjustingProduct}
        onAdjust={handleAdjustStock}
      />
    </div>
  )
}
