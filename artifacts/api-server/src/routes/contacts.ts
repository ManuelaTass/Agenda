import { Router } from "express";
import { db, contactsTable } from "@workspace/db";
import { eq, ilike, or, and, ne } from "drizzle-orm";
import {
  ListContactsQueryParams,
  CreateContactBody,
  GetContactParams,
  UpdateContactParams,
  UpdateContactBody,
  DeleteContactParams,
} from "@workspace/api-zod";

const router = Router();

function serializeContact(c: typeof contactsTable.$inferSelect) {
  return {
    ...c,
    createdAt: c.createdAt.toISOString(),
    updatedAt: c.updatedAt.toISOString(),
  };
}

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

  return res.json(contacts.map(serializeContact));
});

router.post("/contacts", async (req, res) => {
  const parsed = CreateContactBody.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Validation failed" });
  }

  const [duplicate] = await db
    .select()
    .from(contactsTable)
    .where(
      or(
        ilike(contactsTable.email, parsed.data.email),
        eq(contactsTable.telefone, parsed.data.telefone),
      ),
    )
    .limit(1);

  if (duplicate) {
    const field =
      duplicate.email.toLowerCase() === parsed.data.email.toLowerCase()
        ? "e-mail"
        : "telefone";
    return res.status(409).json({
      error: `Este ${field} já está cadastrado para o contato "${duplicate.nome}".`,
    });
  }

  const [created] = await db
    .insert(contactsTable)
    .values(parsed.data)
    .returning();

  return res.status(201).json(serializeContact(created));
});

router.get("/contacts/stats", async (req, res) => {
  const allContacts = await db.select().from(contactsTable);

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const recentCount = allContacts.filter((c) => c.createdAt >= sevenDaysAgo).length;
  const todayCount = allContacts.filter((c) => c.createdAt >= todayStart).length;

  return res.json({ total: allContacts.length, recentCount, todayCount });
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

  return res.json(serializeContact(contact));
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

  const dupConditions = [];
  if (bodyParsed.data.email) {
    dupConditions.push(ilike(contactsTable.email, bodyParsed.data.email));
  }
  if (bodyParsed.data.telefone) {
    dupConditions.push(eq(contactsTable.telefone, bodyParsed.data.telefone));
  }

  if (dupConditions.length > 0) {
    const [duplicate] = await db
      .select()
      .from(contactsTable)
      .where(and(or(...dupConditions), ne(contactsTable.id, paramsParsed.data.id)))
      .limit(1);

    if (duplicate) {
      const field =
        bodyParsed.data.email &&
        duplicate.email.toLowerCase() === bodyParsed.data.email.toLowerCase()
          ? "e-mail"
          : "telefone";
      return res.status(409).json({
        error: `Este ${field} já está cadastrado para o contato "${duplicate.nome}".`,
      });
    }
  }

  const [updated] = await db
    .update(contactsTable)
    .set(bodyParsed.data)
    .where(eq(contactsTable.id, paramsParsed.data.id))
    .returning();

  if (!updated) {
    return res.status(404).json({ error: "Contact not found" });
  }

  return res.json(serializeContact(updated));
});

router.get("/contacts/export", async (req, res) => {
  const contacts = await db
    .select()
    .from(contactsTable)
    .orderBy(contactsTable.id);

  const lines: string[] = [];
  lines.push("-- Exportação da Agenda Telefônica");
  lines.push(`-- Gerado em: ${new Date().toLocaleString("pt-BR")}`);
  lines.push("");
  lines.push("CREATE TABLE IF NOT EXISTS contacts (");
  lines.push("  id SERIAL PRIMARY KEY,");
  lines.push("  nome TEXT NOT NULL,");
  lines.push("  telefone TEXT NOT NULL,");
  lines.push("  email TEXT NOT NULL,");
  lines.push("  created_at TIMESTAMP DEFAULT NOW() NOT NULL,");
  lines.push("  updated_at TIMESTAMP DEFAULT NOW() NOT NULL");
  lines.push(");");
  lines.push("");

  if (contacts.length > 0) {
    lines.push("INSERT INTO contacts (id, nome, telefone, email, created_at, updated_at) VALUES");
    const rows = contacts.map((c, i) => {
      const nome = c.nome.replace(/'/g, "''");
      const telefone = c.telefone.replace(/'/g, "''");
      const email = c.email.replace(/'/g, "''");
      const createdAt = c.createdAt.toISOString();
      const updatedAt = c.updatedAt.toISOString();
      const comma = i < contacts.length - 1 ? "," : ";";
      return `  (${c.id}, '${nome}', '${telefone}', '${email}', '${createdAt}', '${updatedAt}')${comma}`;
    });
    lines.push(...rows);
    lines.push("");
    const maxId = Math.max(...contacts.map((c) => c.id));
    lines.push(`SELECT setval('contacts_id_seq', ${maxId});`);
  } else {
    lines.push("-- Nenhum contato cadastrado.");
  }

  const sql = lines.join("\n");

  res.setHeader("Content-Type", "application/sql");
  res.setHeader(
    "Content-Disposition",
    'attachment; filename="agenda_telefonica.sql"',
  );
  return res.send(sql);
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
