import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getCollection } from "@/app/core/lib/mongodb";
import jwt from "jsonwebtoken";
import { ok, fail } from "@/app/core/lib/response";

const JWT_SECRET = process.env.JWT_SECRET as string;

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return fail("Email and password are required.", 400);
    }

    const users = await getCollection("users");

    const user = await users.findOne({ email });
    if (!user) {
      return fail("Invalid email or password.", 401);
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return fail("Invalid email or password.", 401);
    }

    const token = jwt.sign(
      {
        id: user._id.toString(),
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
      },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    console.log("✅ User logged in:", email);

    const response = ok(
      {
        user: {
          email: user.email,
          first_name: user.first_name,
          last_name: user.last_name,
        },
        token,
      },
      "Successful",
      200
    );

    response.cookies.set({
      name: "auth_token",
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    console.error("❌ Error in /api/login:", error);
    return fail("Internal server error.", 500);
  }
}
