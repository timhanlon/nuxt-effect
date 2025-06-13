import { Schema } from "effect"

// Todo schema definition
export const TodoSchema = Schema.Struct({
  id: Schema.String,
  text: Schema.String,
  completed: Schema.Boolean,
  createdAt: Schema.Date,
})

// Derived types
export type Todo = Schema.Schema.Type<typeof TodoSchema>

// Input schema for creating todos (without id and createdAt)
export const CreateTodoSchema = TodoSchema.pick('text')

export type CreateTodo = Schema.Schema.Type<typeof CreateTodoSchema>

// Input schema for updating todos
export const UpdateTodoSchema = Schema.Struct({
  id: Schema.String,
  text: Schema.optional(Schema.String),
  completed: Schema.optional(Schema.Boolean),
})

export type UpdateTodo = Schema.Schema.Type<typeof UpdateTodoSchema>
