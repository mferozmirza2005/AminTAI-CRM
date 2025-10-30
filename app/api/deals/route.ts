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

export async function GET(req: Request) {
    const user = await getUserFromRequest(req);
    const unauthorized = requireAuth(user);
    if (unauthorized) return fail(unauthorized.body.message, unauthorized.status);

    const { searchParams } = new URL(req.url);
    const stage = searchParams.get("stage") ?? undefined;

    const dealsCol = await getCollection<Deal>("deals");
    const filter: any = { ownerId: user!.id };
    if (stage && STAGES.includes(stage as Stage)) filter.stage = stage;

    const items = await dealsCol.find(filter).sort({ updatedAt: -1 }).limit(200).toArray();
    return ok({ items, stages: STAGES });
}

export async function POST(req: Request) {
    const user = await getUserFromRequest(req);
    const unauthorized = requireAuth(user);
    if (unauthorized) return fail(unauthorized.body.message, unauthorized.status);

    const body = await req.json();
    const title = (body?.title ?? '').trim();
    const stage: Stage = STAGES.includes(body?.stage) ? body.stage : 'Prospect';
    const valueNum = Number(body?.value ?? 0);
    const contactIdRaw = (body?.contactId ?? '').trim();
    const contactId = contactIdRaw ? new ObjectId(contactIdRaw) : undefined;

    if (!title) return fail('Title is required', 400);
    if (Number.isNaN(valueNum) || valueNum < 0) return fail('Value must be a positive number', 400);

    // Optional: ensure contact exists and belongs to owner when provided
    if (contactId) {
        const contactsCol = await getCollection("contacts");
        const contact = await contactsCol.findOne({ _id: contactId, ownerId: user!.id });
        if (!contact) return fail('Linked contact not found', 404);
    }

    const now = new Date();
    const dealsCol = await getCollection<Deal>('deals');
    const result = await dealsCol.insertOne({
        ownerId: user!.id,
        title,
        stage,
        value: valueNum,
        contactId,
        createdAt: now,
        updatedAt: now,
    });

    return ok({ id: result.insertedId.toString() }, 'Successful', 201);
}


