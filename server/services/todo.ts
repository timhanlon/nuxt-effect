import { Effect, Layer, Schema, ServiceMap } from "effect"
import { SqlClient, SqlSchema } from "effect/unstable/sql"
import type { CreateTodo, UpdateTodo } from "@/shared/schemas"

// Schema for decoding SQLite rows into domain Todos.
// SQLite stores completed as 0/1 — BooleanFromBit handles the conversion.
// Column names are auto-camelCased by transformResultNames on the SqliteClient.
const TodoRow = Schema.Struct({
  id: Schema.String,
  text: Schema.String,
  completed: Schema.BooleanFromBit,
  createdAt: Schema.String,
})

export class TodoService extends ServiceMap.Service<TodoService>()("TodoService", {
  make: Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient

    const list = SqlSchema.findAll({
      Request: Schema.Void,
      Result: TodoRow,
      execute: () => sql`SELECT * FROM todos ORDER BY created_at ASC`,
    })

    const findById = SqlSchema.findOne({
      Request: Schema.Struct({ id: Schema.String }),
      Result: TodoRow,
      execute: ({ id }) => sql`SELECT * FROM todos WHERE id = ${id}`,
    })

    return {
      list: list(undefined as void).pipe(Effect.orDie),

      create: (input: CreateTodo) =>
        SqlSchema.findOne({
          Request: Schema.Struct({ id: Schema.String, text: Schema.String }),
          Result: TodoRow,
          execute: (req) =>
            sql`INSERT INTO todos ${sql.insert({ ...req, completed: 0 })} RETURNING *`,
        })({ id: crypto.randomUUID(), text: input.text }).pipe(
          Effect.orDie,
        ),

      update: (input: UpdateTodo) =>
        Effect.gen(function* () {
          const sets: Record<string, unknown> = {}
          if (input.text !== undefined) sets.text = input.text
          if (input.completed !== undefined) sets.completed = input.completed ? 1 : 0

          if (Object.keys(sets).length > 0) {
            yield* sql`UPDATE todos SET ${sql.update(sets)} WHERE id = ${input.id}`
          }

          return yield* findById({ id: input.id })
        }).pipe(
          Effect.catchTag("NoSuchElementError", () => Effect.fail("Todo not found")),
          Effect.catchTag("SqlError", (e) => Effect.die(e)),
          Effect.catchTag("SchemaError", (e) => Effect.die(e)),
        ),

      delete: (id: string) =>
        Effect.gen(function* () {
          yield* findById({ id })
          yield* sql`DELETE FROM todos WHERE id = ${id}`
        }).pipe(
          Effect.catchTag("NoSuchElementError", () => Effect.fail("Todo not found")),
          Effect.catchTag("SqlError", (e) => Effect.die(e)),
          Effect.catchTag("SchemaError", (e) => Effect.die(e)),
        ),
    }
  })
}) {
  static readonly layer = Layer.effect(TodoService)(TodoService.make)
}
