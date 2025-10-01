import { NextRequest, NextResponse } from "next/server";

const products = [
    { id: 1, name: "Product 1", price: 10 },
]

export async function GET(req: NextRequest) {
  return NextResponse.json({
    products
  });
}
