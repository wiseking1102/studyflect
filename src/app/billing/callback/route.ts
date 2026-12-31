import { NextResponse, type NextRequest } from "next/server";
import { confirmPayment } from "@/features/billing/server";

export async function GET(request: NextRequest) {
  const reference = request.nextUrl.searchParams.get("reference") ?? "";
  const paid = await confirmPayment(reference).catch(() => false);
  return NextResponse.redirect(new URL(`/upgrade?status=${paid ? "paid" : "pending"}`, request.url));
}
