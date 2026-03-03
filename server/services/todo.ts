import { DateTime, Effect, Layer, Ref, ServiceMap } from "effect"
import type { Todo, CreateTodo, UpdateTodo } from "@/shared/schemas"

// In-memory storage for our POC
let nextId = 1
const generateId = () => `todo-${nextId++}`

// Simple in-memory todo store using Effect Ref
export class TodoService extends ServiceMap.Service<TodoService>()("TodoService", {
  make: Effect.gen(function* () {
    const todosRef = yield* Ref.make<Todo[]>([])

    return {
      list: Effect.gen(function* () {
        const todos = yield* Ref.get(todosRef)
        return todos
      }),

      create: (input: CreateTodo) =>
        Effect.gen(function* () {
          const newTodo: Todo = {
            id: generateId(),
            text: input.text,
            completed: false,
            createdAt: DateTime.nowUnsafe(),
          }

          yield* Ref.update(todosRef, (todos) => [...todos, newTodo])
          return newTodo
        }),

      update: (input: UpdateTodo) =>
        Effect.gen(function* () {
          const updatedTodo = yield* Ref.updateAndGet(todosRef, (todos) => {
            const index = todos.findIndex((todo) => todo.id === input.id)
            if (index === -1) {
              return todos
            }

            const updated = {
              ...todos[index],
              ...(input.text !== undefined && { text: input.text }),
              ...(input.completed !== undefined && { completed: input.completed }),
            }

            return [...todos.slice(0, index), updated, ...todos.slice(index + 1)]
          })

          const todo = updatedTodo.find((t) => t.id === input.id)
          if (!todo) {
            return yield* Effect.fail("Todo not found")
          }

          return todo
        }),

      delete: (id: string) =>
        Effect.gen(function* () {
          const todos = yield* Ref.get(todosRef)
          const exists = todos.some((todo) => todo.id === id)

          if (!exists) {
            return yield* Effect.fail("Todo not found")
          }

          yield* Ref.update(todosRef, (todos) =>
            todos.filter((todo) => todo.id !== id)
          )
        }),
    }
  })
}) {
  static readonly layer = Layer.effect(TodoService)(TodoService.make)
}
