import { NextResponse } from "next/server";
import { ok } from "@/app/core/lib/response";

export async function POST() {
    const res = ok({ ok: true }, "Successful", 200);
    res.cookies.set({
        name: "auth_token",
        value: "",
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        path: "/",
        maxAge: 0,
    });
    return res;
}


