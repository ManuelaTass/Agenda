import { Router } from "express";
import { db, contactsTable } from "@workspace/db";
import { eq, ilike, or, desc, gte } from "drizzle-orm";
import {
  ListContactsQueryParams,
  CreateContactBody,
  GetContactParams,
  UpdateContactParams,
  UpdateContactBody,
  DeleteContactParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/contacts", async (req, res) => {
  const parsed = ListContactsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid query parameters" });
  }
  const { search } = parsed.data;

  let contacts;
  if (search && search.trim()) {
    const term = `%${search.trim()}%`;
    contacts = await db
      .select()
      .from(contactsTable)
      .where(
        or(
          ilike(contactsTable.nome, term),
          ilike(contactsTable.telefone, term),
          ilike(contactsTable.email, term),
        ),
      )
      .orderBy(contactsTable.nome);
  } else {
    contacts = await db
      .select()
      .from(contactsTable)
      .orderBy(contactsTable.nome);
  }

  return res.json(
    contacts.map((c) => ({
      ...c,
      createdAt: c.createdAt.toISOString(),
    })),
  );
});

router.post("/contacts", async (req, res) => {
  const parsed = CreateContactBody.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Validation failed" });
  }

  const [created] = await db
    .insert(contactsTable)
    .values(parsed.data)
    .returning();

  return res.status(201).json({
    ...created,
    createdAt: created.createdAt.toISOString(),
  });
});

router.get("/contacts/stats", async (req, res) => {
  const allContacts = await db.select().from(contactsTable);
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const recentCount = allContacts.filter(
    (c) => c.createdAt >= sevenDaysAgo,
  ).length;

  return res.json({ total: allContacts.length, recentCount });
});

router.get("/contacts/:id", async (req, res) => {
  const parsed = GetContactParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid id" });
  }

  const [contact] = await db
    .select()
    .from(contactsTable)
    .where(eq(contactsTable.id, parsed.data.id));

  if (!contact) {
    return res.status(404).json({ error: "Contact not found" });
  }

  return res.json({
    ...contact,
    createdAt: contact.createdAt.toISOString(),
  });
});

router.patch("/contacts/:id", async (req, res) => {
  const paramsParsed = UpdateContactParams.safeParse({
    id: Number(req.params.id),
  });
  if (!paramsParsed.success) {
    return res.status(400).json({ error: "Invalid id" });
  }

  const bodyParsed = UpdateContactBody.safeParse(req.body);
  if (!bodyParsed.success) {
    return res.status(400).json({ error: "Validation failed" });
  }

  const [updated] = await db
    .update(contactsTable)
    .set(bodyParsed.data)
    .where(eq(contactsTable.id, paramsParsed.data.id))
    .returning();

  if (!updated) {
    return res.status(404).json({ error: "Contact not found" });
  }

  return res.json({
    ...updated,
    createdAt: updated.createdAt.toISOString(),
  });
});

router.delete("/contacts/:id", async (req, res) => {
  const parsed = DeleteContactParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid id" });
  }

  const [deleted] = await db
    .delete(contactsTable)
    .where(eq(contactsTable.id, parsed.data.id))
    .returning();

  if (!deleted) {
    return res.status(404).json({ error: "Contact not found" });
  }

  return res.status(204).send();
});

export default router;
