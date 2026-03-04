<script setup lang="ts">
import { Effect } from 'effect'
import { RpcClient } from 'effect/unstable/rpc'
import { AsyncResult } from 'effect/unstable/reactivity'
import { TodoRpc } from '@/shared/rpc'

const addTodoInput = ref('')

const todos = useEffectQuery(
  ["todos"],
  Effect.flatMap(RpcClient.make(TodoRpc), (client) => client.listTodos()),
)

const createTodo = useEffectMutation(
  ["todos"],
  (text: string) => Effect.flatMap(RpcClient.make(TodoRpc), (client) => client.createTodo({ text })),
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

const handleDeleteTodo = (id: string) => {
  if (AsyncResult.isSuccess(todos.value)) {
    todos.value = AsyncResult.success(
      todos.value.value.filter((t) => t.id !== id),
    )
  }
}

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
          <TodoItem v-for="todo in todos.value" :key="todo.id" :todo="todo" @delete="handleDeleteTodo" />
        </template>
        <div v-else-if="AsyncResult.isFailure(todos)" class="text-red-500 p-4">
          Failed to load todos
        </div>
        <template #footer>
          <div class="flex gap-2">
            <UInput
              type="text"
              v-model="addTodoInput"
              :disabled="AsyncResult.isWaiting(createTodo.result.value)"
              placeholder="Enter todo text"
            />
            <UButton
              @click="handleAddTodo"
              :disabled="AsyncResult.isWaiting(createTodo.result.value) || !addTodoInput.trim()"
              :loading="AsyncResult.isWaiting(createTodo.result.value)"
            >
              Add Todo
            </UButton>
          </div>
        </template>
      </UCard>
    </UContainer>
  </UApp>
</template>
