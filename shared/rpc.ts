import { Rpc, RpcGroup } from "@effect/rpc"
import { Data, Schema } from "effect"
import { TodoSchema, CreateTodoSchema, UpdateTodoSchema } from "./schemas"

// Define our RPC group with all todo procedures
export class TodoRpc extends RpcGroup.make(
  Rpc.make("test", {
    error: Schema.String,
    success: Schema.String,
    payload: Schema.Struct({}),
  }),
  
  Rpc.make("listTodos", {
    error: Schema.String,
    success: Schema.Array(TodoSchema),
    payload: Schema.Struct({}),
  }),
  
  Rpc.make("createTodo", {
    error: Schema.String,
    success: TodoSchema,
    payload: CreateTodoSchema,
  }),
  
  Rpc.make("updateTodo", {
    error: Schema.String,
    success: TodoSchema,
    payload: UpdateTodoSchema,
  }),
  
  Rpc.make("deleteTodo", {
    error: Schema.String,
    success: Schema.Void,
    payload: Schema.Struct({ id: Schema.String }),
  })
) {} 