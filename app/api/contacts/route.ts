import { NextResponse } from "next/server";
import { getCollection } from "@/app/core/lib/mongodb";
import { getUserFromRequest, requireAuth } from "@/app/core/lib/auth";
import { ObjectId } from "mongodb";
import { ok, fail } from "@/app/core/lib/response";

type Contact = {
    _id?: ObjectId;
    ownerId: string;
    name: string;
    email?: string;
    phone?: string;
    company?: string;
    createdAt: Date;
    updatedAt: Date;
};

export async function GET(req: Request) {
    const user = await getUserFromRequest(req);
    const unauthorized = requireAuth(user);
    if (unauthorized) return fail(unauthorized.body.message, unauthorized.status);

    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q")?.trim();

    const contactsCol = await getCollection<Contact>("contacts");
    const filter: any = { ownerId: user!.id };
    if (q) {
        const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
        filter.$or = [
            { name: regex },
            { email: regex },
            { phone: regex },
            { company: regex },
        ];
    }

    const items = await contactsCol
        .find(filter)
        .sort({ updatedAt: -1 })
        .limit(200)
        .toArray();

    return ok({ items });
}

export async function POST(req: Request) {
    const user = await getUserFromRequest(req);
    const unauthorized = requireAuth(user);
    if (unauthorized) return fail(unauthorized.body.message, unauthorized.status);

    const body = await req.json();
    const name = (body?.name ?? "").trim();
    const email = (body?.email ?? "").trim();
    const phone = (body?.phone ?? "").trim();
    const company = (body?.company ?? "").trim();

    if (!name) {
        return fail("Name is required", 400);
    }

    const now = new Date();
    const doc: Contact = {
        ownerId: user!.id,
        name,
        email: email || undefined,
        phone: phone || undefined,
        company: company || undefined,
        createdAt: now,
        updatedAt: now,
    };

    const contactsCol = await getCollection<Contact>("contacts");
    const result = await contactsCol.insertOne(doc);

    return ok({ id: result.insertedId.toString() }, "Successful", 201);
}


