import { prisma } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function GET() {
  try {
    const records = await prisma.creditRecord.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        customer: true,
      },
    });
    return NextResponse.json(records);
  } catch (error) {
    console.error("Error fetching credit records:", error);
    return NextResponse.json(
      { error: "Failed to fetch credit records" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { amount, type, description, customerId } = body;

    if (!amount || !type || !customerId) {
      return NextResponse.json(
        { error: "Amount, type, and customerId are required" },
        { status: 400 }
      );
    }

    const record = await prisma.creditRecord.create({
      data: {
        amount,
        type,
        description,
        customerId,
      },
      include: {
        customer: true,
      },
    });

    return NextResponse.json(record, { status: 201 });
  } catch (error) {
    console.error("Error creating credit record:", error);
    return NextResponse.json(
      { error: "Failed to create credit record" },
      { status: 500 }
    );
  }
}
