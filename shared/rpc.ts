import { Rpc, RpcGroup } from "effect/unstable/rpc"
import { Schema } from "effect"
import { TodoSchema, CreateTodoSchema, UpdateTodoSchema } from "./schemas"

// Define our RPC group with all todo procedures
export const TodoRpc = RpcGroup.make(
  Rpc.make("test", {
    success: Schema.String,
  }),

  Rpc.make("listTodos", {
    success: Schema.Array(TodoSchema),
  }),

  Rpc.make("createTodo", {
    success: TodoSchema,
    payload: CreateTodoSchema,
  }),

  Rpc.make("updateTodo", {
    success: TodoSchema,
    error: Schema.String,
    payload: UpdateTodoSchema,
  }),

  Rpc.make("deleteTodo", {
    success: Schema.Void,
    error: Schema.String,
    payload: { id: Schema.String },
  })
)
