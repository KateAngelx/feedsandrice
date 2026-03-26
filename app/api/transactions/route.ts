import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// GET all transactions
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const customerId = searchParams.get('customerId')

    const where = customerId ? { customerId } : {}

    const transactions = await prisma.transaction.findMany({
      where,
      include: {
        items: true,
        customer: true,
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(transactions)
  } catch (error) {
    console.error('Get transactions error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST create new transaction
export async function POST(req: NextRequest) {
  try {
    const data = await req.json()

    if (!data.cashierId || !data.items || data.items.length === 0) {
      return NextResponse.json(
        { error: 'Missing required fields: cashierId and items' },
        { status: 400 }
      )
    }

    // Create transaction with items
    const transaction = await prisma.transaction.create({
      data: {
        subtotal: data.subtotal || 0,
        discount: data.discount || 0,
        total: data.total || 0,
        paymentMethod: data.paymentMethod || 'cash',
        amountPaid: data.amountPaid || 0,
        change: data.change || 0,
        customerId: data.customerId,
        customerName: data.customerName,
        cashierId: data.cashierId,
        cashierName: data.cashierName,
        items: {
          create: data.items.map((item: any) => ({
            productId: item.productId,
            productName: item.productName,
            quantity: item.quantity,
            unit: item.unit,
            price: item.price,
            priceType: item.priceType,
            subtotal: item.subtotal,
          })),
        },
      },
      include: {
        items: true,
        customer: true,
      },
    })

    // Update customer credit balance if payment method is credit
    if (data.paymentMethod === 'credit' && data.customerId) {
      await prisma.customer.update({
        where: { id: data.customerId },
        data: {
          creditBalance: {
            increment: data.total,
          },
        },
      })
    }

    return NextResponse.json(transaction, { status: 201 })
  } catch (error) {
    console.error('Create transaction error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
