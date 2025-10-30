import { getCollection } from "@/app/core/lib/mongodb";
import { getUserFromRequest, requireAuth } from "@/app/core/lib/auth";
import { ok, fail } from "@/app/core/lib/response";
import bcrypt from "bcryptjs";

export async function PUT(req: Request) {
    const user = await getUserFromRequest(req);
    const unauthorized = requireAuth(user);
    if (unauthorized) return fail(unauthorized.body.message, unauthorized.status);

    const body = await req.json();
    const currentPassword = String(body?.currentPassword ?? '');
    const newPassword = String(body?.newPassword ?? '');
    if (!currentPassword || !newPassword) return fail('Both passwords are required', 400);
    if (newPassword.length < 8) return fail('Password must be at least 8 characters', 400);

    const { ObjectId } = await import('mongodb');
    const users = await getCollection("users");
    const me = await users.findOne({ _id: ObjectId.createFromHexString(user!.id) });
    if (!me) return fail('Not found', 404);

    const valid = await bcrypt.compare(currentPassword, me.password);
    if (!valid) return fail('Current password is incorrect', 401);

    const hashed = await bcrypt.hash(newPassword, 10);
    await users.updateOne({ _id: me._id }, { $set: { password: hashed, updatedAt: new Date() } });
    return ok({ ok: true });
}


