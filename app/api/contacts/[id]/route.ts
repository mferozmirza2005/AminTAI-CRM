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

function parseId(id: string) {
    try {
        return new ObjectId(id);
    } catch {
        return null;
    }
}

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
    const user = await getUserFromRequest(_req);
    const unauthorized = requireAuth(user);
    if (unauthorized) return fail(unauthorized.body.message, unauthorized.status);

    const p = await params;
    const objectId = parseId(p.id);
    if (!objectId) return fail("Invalid id", 400);

    const contactsCol = await getCollection<Contact>("contacts");
    const item = await contactsCol.findOne({ _id: objectId, ownerId: user!.id });
    if (!item) return fail("Not found", 404);

    return ok({ item });
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
    const user = await getUserFromRequest(req);
    const unauthorized = requireAuth(user);
    if (unauthorized) return fail(unauthorized.body.message, unauthorized.status);

    const p = await params;
    const objectId = parseId(p.id);
    if (!objectId) return fail("Invalid id", 400);

    const body = await req.json();
    const name = (body?.name ?? "").trim();
    const email = (body?.email ?? "").trim();
    const phone = (body?.phone ?? "").trim();
    const company = (body?.company ?? "").trim();

    if (!name) {
        return fail("Name is required", 400);
    }

    const contactsCol = await getCollection<Contact>("contacts");
    const result = await contactsCol.updateOne(
        { _id: objectId, ownerId: user!.id },
        {
            $set: {
                name,
                email: email || undefined,
                phone: phone || undefined,
                company: company || undefined,
                updatedAt: new Date(),
            },
        },
    );

    if (!result.matchedCount) return fail("Not found", 404);
    return ok({ ok: true });
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
    const user = await getUserFromRequest(req);
    const unauthorized = requireAuth(user);
    if (unauthorized) return fail(unauthorized.body.message, unauthorized.status);

    const p = await params;
    const objectId = parseId(p.id);
    if (!objectId) return fail("Invalid id", 400);

    const contactsCol = await getCollection<Contact>("contacts");
    const result = await contactsCol.deleteOne({ _id: objectId, ownerId: user!.id });
    if (!result.deletedCount) return fail("Not found", 404);
    return ok({ ok: true });
}


