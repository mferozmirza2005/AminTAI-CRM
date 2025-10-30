import { getCollection } from "@/app/core/lib/mongodb";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { ok, fail } from "@/app/core/lib/response";

const JWT_SECRET = process.env.JWT_SECRET as string;

export async function POST(req: Request) {
  try {
    const { first_name, last_name, email, password } = await req.json();

    if (!first_name || !last_name || !email || !password) {
      return fail("All fields are required.", 400);
    }

    const users = await getCollection("users");

    const existingUser = await users.findOne({ email });
    if (existingUser) {
      return fail("User already exists.", 409);
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await users.insertOne({
      first_name,
      last_name,
      email,
      password: hashedPassword,
      createdAt: new Date(),
    });

    const token = jwt.sign(
      {
        id: result.insertedId.toString(),
        email,
        first_name,
        last_name,
      },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    const response = ok(
      {
        user: {
          first_name,
          last_name,
          email,
        },
        token,
      },
      "Successful",
      201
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
    console.error("❌ Error in /api/register:", error);
    return fail("Internal server error.", 500);
  }
}
