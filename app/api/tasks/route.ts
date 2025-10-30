import { getCollection } from "@/app/core/lib/mongodb";
import { getUserFromRequest, requireAuth } from "@/app/core/lib/auth";
import { ok, fail } from "@/app/core/lib/response";
import { ObjectId } from "mongodb";

type Task = {
    _id?: ObjectId;
    ownerId: string;
    title: string;
    dueDate?: Date;
    contactId?: ObjectId;
    dealId?: ObjectId;
    completed: boolean;
    createdAt: Date;
    updatedAt: Date;
};

export async function GET(req: Request) {
    const user = await getUserFromRequest(req);
    const unauthorized = requireAuth(user);
    if (unauthorized) return fail(unauthorized.body.message, unauthorized.status);

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status"); // all | open | done
    const filter: any = { ownerId: user!.id };
    if (status === "open") filter.completed = false;
    if (status === "done") filter.completed = true;

    const tasksCol = await getCollection<Task>("tasks");
    const items = await tasksCol.find(filter).sort({ updatedAt: -1 }).limit(200).toArray();
    return ok({ items });
}

export async function POST(req: Request) {
    const user = await getUserFromRequest(req);
    const unauthorized = requireAuth(user);
    if (unauthorized) return fail(unauthorized.body.message, unauthorized.status);

    const body = await req.json();
    const title = (body?.title ?? '').trim();
    const dueDateStr = (body?.dueDate ?? '').trim();
    const contactId = body?.contactId ? new ObjectId(String(body.contactId)) : undefined;
    const dealId = body?.dealId ? new ObjectId(String(body.dealId)) : undefined;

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

    const now = new Date();
    const tasksCol = await getCollection<Task>('tasks');
    const result = await tasksCol.insertOne({
        ownerId: user!.id,
        title,
        dueDate: dueDateStr ? new Date(dueDateStr) : undefined,
        contactId,
        dealId,
        completed: false,
        createdAt: now,
        updatedAt: now,
    });

    return ok({ id: result.insertedId.toString() }, 'Successful', 201);
}


