import { getCollection } from "@/app/core/lib/mongodb";
import { getUserFromRequest, requireAuth } from "@/app/core/lib/auth";
import { ok, fail } from "@/app/core/lib/response";

export async function GET(req: Request) {
    const user = await getUserFromRequest(req);
    const unauthorized = requireAuth(user);
    if (unauthorized) return fail(unauthorized.body.message, unauthorized.status);

    const [contactsCol, dealsCol, tasksCol] = await Promise.all([
        getCollection('contacts'),
        getCollection('deals'),
        getCollection('tasks'),
    ]);

    const ownerId = user!.id;
    const [contacts, deals, tasksOpen, tasksDone, pipeline] = await Promise.all([
        contactsCol.countDocuments({ ownerId }),
        dealsCol.countDocuments({ ownerId }),
        tasksCol.countDocuments({ ownerId, completed: false }),
        tasksCol.countDocuments({ ownerId, completed: true }),
        dealsCol.aggregate([
            { $match: { ownerId } },
            { $group: { _id: "$stage", total: { $sum: "$value" }, count: { $sum: 1 } } },
        ]).toArray(),
    ]);

    return ok({
        totals: { contacts, deals, tasksOpen, tasksDone },
        pipeline,
    });
}


