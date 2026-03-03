import { Schema } from "effect"

// Todo schema definition
export const TodoSchema = Schema.Struct({
  id: Schema.String,
  text: Schema.String,
  completed: Schema.Boolean,
  createdAt: Schema.DateTimeUtcFromString,
})

// Derived types
export type Todo = Schema.Schema.Type<typeof TodoSchema>

// Input schema for creating todos (derived from TodoSchema)
export const CreateTodoSchema = Schema.Struct({
  text: TodoSchema.fields.text,
})

export type CreateTodo = Schema.Schema.Type<typeof CreateTodoSchema>

// Input schema for updating todos
export const UpdateTodoSchema = Schema.Struct({
  id: Schema.String,
  text: Schema.optionalKey(Schema.String),
  completed: Schema.optionalKey(Schema.Boolean),
})

export type UpdateTodo = Schema.Schema.Type<typeof UpdateTodoSchema>
