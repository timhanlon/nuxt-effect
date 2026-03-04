import { Schema } from "effect"

// Todo schema definition
export const TodoSchema = Schema.Struct({
  id: Schema.String,
  text: Schema.String,
  completed: Schema.Boolean,
  createdAt: Schema.String,
})

// Derived types
export type Todo = typeof TodoSchema.Type

// Input schema for creating todos (derived from TodoSchema)
export const CreateTodoSchema = Schema.Struct({
  text: TodoSchema.fields.text,
})

export type CreateTodo = typeof CreateTodoSchema.Type

// Input schema for updating todos
export const UpdateTodoSchema = Schema.Struct({
  id: Schema.String,
  text: Schema.optionalKey(Schema.String),
  completed: Schema.optionalKey(Schema.Boolean),
})

export type UpdateTodo = typeof UpdateTodoSchema.Type
