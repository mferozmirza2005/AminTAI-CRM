import { getCollection } from "@/app/core/lib/mongodb";
import { getUserFromRequest, requireAuth } from "@/app/core/lib/auth";
import { ok, fail } from "@/app/core/lib/response";

export async function GET(req: Request) {
    const user = await getUserFromRequest(req);
    const unauthorized = requireAuth(user);
    if (unauthorized) return fail(unauthorized.body.message, unauthorized.status);

    const users = await getCollection("users");
    const me = await users.findOne(
        { _id: (await import("mongodb")).ObjectId.createFromHexString(user!.id) },
        { projection: { password: 0 } }
    );
    if (!me) return fail("Not found", 404);
    return ok({ user: me });
}

export async function PUT(req: Request) {
    const user = await getUserFromRequest(req);
    const unauthorized = requireAuth(user);
    if (unauthorized) return fail(unauthorized.body.message, unauthorized.status);

    const body = await req.json();
    const first_name = (body?.first_name ?? '').trim();
    const last_name = (body?.last_name ?? '').trim();
    const email = (body?.email ?? '').trim().toLowerCase();
    const preferences = body?.preferences ?? {};

    if (!first_name || !last_name || !email) return fail('All fields are required', 400);

    const { ObjectId } = await import('mongodb');
    const users = await getCollection("users");

    // ensure email unique (excluding self)
    const exists = await users.findOne({ email, _id: { $ne: ObjectId.createFromHexString(user!.id) } });
    if (exists) return fail('Email already in use', 409);

    const res = await users.updateOne(
        { _id: ObjectId.createFromHexString(user!.id) },
        { $set: { first_name, last_name, email, preferences, updatedAt: new Date() } }
    );
    if (!res.matchedCount) return fail('Not found', 404);
    return ok({ ok: true });
}


