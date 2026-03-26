import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// GET all products or by category
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const category = searchParams.get('category')

    const where = category ? { category } : {}

    const products = await prisma.product.findMany({
      where,
      select: {
        id: true,
        name: true,
        category: true,
        retailPrice: true,
        wholesalePrice: true,
        capitalPrice: true,
        stock: true,
        unit: true,
        lowStockThreshold: true,
        isApproved: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(products)
  } catch (error) {
    console.error('Get products error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST create new product (admin only)
export async function POST(req: NextRequest) {
  try {
    const data = await req.json()

    if (!data.name || !data.category || !data.createdBy) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const product = await prisma.product.create({
      data: {
        name: data.name,
        category: data.category,
        retailPrice: data.retailPrice || 0,
        wholesalePrice: data.wholesalePrice || 0,
        capitalPrice: data.capitalPrice || 0,
        stock: data.stock || 0,
        unit: data.unit || 'piece',
        lowStockThreshold: data.lowStockThreshold || 5,
        isApproved: data.isApproved || false,
        createdBy: data.createdBy,
        approvedBy: data.approvedBy,
      },
    })

    return NextResponse.json(product, { status: 201 })
  } catch (error) {
    console.error('Create product error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
