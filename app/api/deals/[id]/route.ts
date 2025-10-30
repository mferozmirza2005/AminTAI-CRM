import { NextResponse } from "next/server";
import { getCollection } from "@/app/core/lib/mongodb";
import { getUserFromRequest, requireAuth } from "@/app/core/lib/auth";
import { ObjectId } from "mongodb";
import { ok, fail } from "@/app/core/lib/response";

const STAGES = ["Prospect", "Qualified", "Proposal", "Won", "Lost"] as const;
type Stage = (typeof STAGES)[number];

type Deal = {
    _id?: ObjectId;
    ownerId: string;
    title: string;
    stage: Stage;
    value: number;
    contactId?: ObjectId;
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

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
    const user = await getUserFromRequest(req);
    const unauthorized = requireAuth(user);
    if (unauthorized) return fail(unauthorized.body.message, unauthorized.status);

    const p = await params;
    const _id = parseId(p.id);
    if (!_id) return fail('Invalid id', 400);

    const dealsCol = await getCollection<Deal>('deals');
    const item = await dealsCol.findOne({ _id, ownerId: user!.id });
    if (!item) return fail('Not found', 404);
    return ok({ item, stages: STAGES });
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
    const stage: Stage = STAGES.includes(body?.stage) ? body.stage : 'Prospect';
    const valueNum = Number(body?.value ?? 0);
    const contactIdRaw = (body?.contactId ?? '').trim();
    const contactId = contactIdRaw ? parseId(contactIdRaw) ?? undefined : undefined;

    if (!title) return fail('Title is required', 400);
    if (Number.isNaN(valueNum) || valueNum < 0) return fail('Value must be a positive number', 400);

    if (contactId) {
        const contactsCol = await getCollection('contacts');
        const contact = await contactsCol.findOne({ _id: contactId, ownerId: user!.id });
        if (!contact) return fail('Linked contact not found', 404);
    }

    const dealsCol = await getCollection<Deal>('deals');
    const res = await dealsCol.updateOne(
        { _id, ownerId: user!.id },
        { $set: { title, stage, value: valueNum, contactId, updatedAt: new Date() } },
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

    const dealsCol = await getCollection<Deal>('deals');
    const res = await dealsCol.deleteOne({ _id, ownerId: user!.id });
    if (!res.deletedCount) return fail('Not found', 404);
    return ok({ ok: true });
}


