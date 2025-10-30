import { getCollection } from "@/app/core/lib/mongodb";
import { getUserFromRequest, requireAuth } from "@/app/core/lib/auth";
import { ok, fail } from "@/app/core/lib/response";
import { ObjectId } from "mongodb";

function parseId(id: string) {
    try { return new ObjectId(id); } catch { return null; }
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
    const user = await getUserFromRequest(req);
    const unauthorized = requireAuth(user);
    if (unauthorized) return fail(unauthorized.body.message, unauthorized.status);

    const p = await params;
    const _id = parseId(p.id);
    if (!_id) return fail('Invalid id', 400);

    const body = await req.json();
    const title = (body?.title ?? '').trim();
    const completed = Boolean(body?.completed);
    const dueDateStr = (body?.dueDate ?? '').trim();
    const contactId = body?.contactId ? parseId(String(body.contactId)) ?? undefined : undefined;
    const dealId = body?.dealId ? parseId(String(body.dealId)) ?? undefined : undefined;

    if (!title) return fail('Title is required', 400);

    if (contactId) {
        const contactsCol = await getCollection('contacts');
        const contact = await contactsCol.findOne({ _id: contactId, ownerId: user!.id });
        if (!contact) return fail('Linked contact not found', 404);
    }
    if (dealId) {
        const dealsCol = await getCollection('deals');
        const deal = await dealsCol.findOne({ _id: dealId, ownerId: user!.id });
        if (!deal) return fail('Linked deal not found', 404);
    }

    const tasksCol = await getCollection('tasks');
    const res = await tasksCol.updateOne(
        { _id, ownerId: user!.id },
        { $set: { title, completed, dueDate: dueDateStr ? new Date(dueDateStr) : undefined, contactId, dealId, updatedAt: new Date() } }
    );
    if (!res.matchedCount) return fail('Not found', 404);
    return ok({ ok: true });
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
    const user = await getUserFromRequest(req);
    const unauthorized = requireAuth(user);
    if (unauthorized) return fail(unauthorized.body.message, unauthorized.status);

    const p = await params;
    const _id = parseId(p.id);
    if (!_id) return fail('Invalid id', 400);

    const tasksCol = await getCollection('tasks');
    const res = await tasksCol.deleteOne({ _id, ownerId: user!.id });
    if (!res.deletedCount) return fail('Not found', 404);
    return ok({ ok: true });
}


