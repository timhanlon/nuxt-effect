import { Effect, Ref } from "effect"
import { Todo, CreateTodo, UpdateTodo } from "@/shared/schemas"

// In-memory storage for our POC
let nextId = 1
const generateId = () => `todo-${nextId++}`

// Simple in-memory todo store using Effect Ref
export class TodoService extends Effect.Service<TodoService>()(
  "TodoService",
  {
    effect: Effect.gen(function* () {
      const todosRef = yield* Ref.make<Todo[]>([])

      return {
        // List all todos
        list: Effect.gen(function* () {
          const todos = yield* Ref.get(todosRef)
          return todos
        }),

        // Create a new todo
        create: (input: CreateTodo) =>
          Effect.gen(function* () {
            const newTodo: Todo = {
              id: generateId(),
              text: input.text,
              completed: false,
              createdAt: new Date(),
            }

            yield* Ref.update(todosRef, (todos) => [...todos, newTodo])
            return newTodo
          }),

        // Update an existing todo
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

        // Delete a todo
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
  },
) {} 