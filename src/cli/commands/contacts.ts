/** Commandes : Contacts. */
import { readFileSync } from "node:fs"
import { program, client, out, list } from "../context.js"
import { ok, table, warn } from "../format.js"

const contacts = program.command("contacts").description("Carnet de contacts")

contacts
  .command("ls")
  .description("Lister / rechercher")
  .option("-q, --query <q>", "Recherche")
  .option("-t, --tag <tag>", "Filtrer par tag")
  .option("-l, --limit <n>", "Nombre", "100")
  .action(async (o: { query?: string; tag?: string; limit: string }) => {
    out(await client().get("/api/v1/contacts", { q: o.query, tag: o.tag, limit: o.limit }), (rows: any[]) =>
      table(rows.map((r) => ({ id: r.id, name: r.name, phone: r.phone, tags: r.tags.join(", ") }))),
    )
  })

contacts
  .command("add <name> <phone>")
  .description("Ajouter / mettre a jour un contact")
  .option("-t, --tags <tags>", "Tags (virgules)", list)
  .action(async (name: string, phone: string, o: { tags?: string[] }) => {
    out(await client().post("/api/v1/contacts", { name, phone, tags: o.tags }), (ct) => ok(`${ct.name} (${ct.phone})`))
  })

contacts
  .command("rm <id>")
  .description("Supprimer un contact")
  .action(async (id: string) => {
    await client().del(`/api/v1/contacts/${id}`)
    ok("Contact supprime")
  })

contacts
  .command("import <csv>")
  .description("Importer un CSV : nom,numero[,tags separes par |]")
  .action(async (file: string) => {
    const res = await client().post("/api/v1/contacts/import", { csv: readFileSync(file, "utf8") })
    out(res, (r) => {
      ok(`${r.created} cree(s), ${r.updated} mis a jour`)
      for (const e of r.errors) warn(e)
    })
  })

contacts
  .command("tags")
  .description("Tags utilises")
  .action(async () => {
    out(await client().get("/api/v1/contacts/tags"), (rows: any[]) => table(rows))
  })
