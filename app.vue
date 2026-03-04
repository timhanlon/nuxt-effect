<script setup lang="ts">
import { AsyncResult } from 'effect/unstable/reactivity'

const client = useTodoClient()
const addTodoInput = ref('')

const todos = useEffectQuery(["todos"], client.listTodos())

const createTodo = useEffectMutation(
  ["todos"],
  (text: string) => client.createTodo({ text }),
  {
    onMutate: (text: string) => {
      const previous = todos.value
      if (AsyncResult.isSuccess(todos.value)) {
        todos.value = AsyncResult.success([
          ...todos.value.value,
          { id: crypto.randomUUID(), text, completed: false, createdAt: new Date().toISOString() },
        ])
      }
      return previous
    },
    onError: (previous) => { todos.value = previous },
  },
)

const deleteTodo = useEffectMutation(
  ["todos"],
  (id: string) => client.deleteTodo({ id }),
  {
    onMutate: (id: string) => {
      const previous = todos.value
      if (AsyncResult.isSuccess(todos.value)) {
        todos.value = AsyncResult.success(
          todos.value.value.filter((t) => t.id !== id),
        )
      }
      return previous
    },
    onError: (previous) => { todos.value = previous },
  },
)

const handleAddTodo = () => {
  createTodo.execute(addTodoInput.value)
  addTodoInput.value = ''
}
</script>

<template>
  <UApp>
    <UContainer class="flex items-center justify-center min-h-screen">
      <UCard class="max-w-md mx-auto">
        <div v-if="AsyncResult.isInitial(todos)" class="text-center p-4">
          Loading...
        </div>
        <template v-else-if="AsyncResult.isSuccess(todos)">
          <TodoItem v-for="todo in todos.value" :key="todo.id" :todo="todo" @delete="(id) => deleteTodo.execute(id)" />
        </template>
        <div v-else-if="AsyncResult.isFailure(todos)" class="text-red-500 p-4">
          Failed to load todos
        </div>
        <template #footer>
          <div class="flex gap-2">
            <UInput
              type="text"
              v-model="addTodoInput"
              placeholder="Enter todo text"
            />
            <UButton
              @click="handleAddTodo"
              :disabled="!addTodoInput.trim()"
            >
              Add Todo
            </UButton>
          </div>
        </template>
      </UCard>
    </UContainer>
  </UApp>
</template>
