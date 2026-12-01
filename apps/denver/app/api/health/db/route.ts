import { db } from "@/lib/denver/db";
import { NextResponse } from "next/server";

export async function GET() {
    try {
        const result = await db.execute(
            "SELECT COUNT(*)::int AS buildings FROM buildings"
        );

        return NextResponse.json({
            connected: true,
            ...result.rows[0],
        });
    } catch (error) {
        console.error("Database connection failed:", error);

        return NextResponse.json(
            { connected: false },
            { status: 500 }
        );
    }
}