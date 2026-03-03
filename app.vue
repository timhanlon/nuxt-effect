<script setup lang="ts">
import { Effect } from 'effect'
import type { Todo } from '@/shared/schemas'

const { listTodos, createTodo } = useTodoClient()
const addTodoInput = ref('')
const isLoading = ref(false)
const error = ref<string | null>(null)
const success = ref<string | null>(null)

const { data, refresh } = useAsyncData('todos', () => listTodos().pipe(
  Effect.runPromise,
))

const handleAddTodo = () => {
  isLoading.value = true
  error.value = null
  success.value = null
  
  createTodo(addTodoInput.value).pipe(
    Effect.match({
      onFailure: (err) => {
        isLoading.value = false
        error.value = `Failed to create todo: ${err}`
      },
      onSuccess: (result: Todo) => {
        isLoading.value = false
        success.value = `Todo "${result.text}" created successfully!`
        addTodoInput.value = ''
        refresh()
      }
    }),
    Effect.runPromise
  )
}
</script>

<template>
  <UApp>
    <UContainer class="flex items-center justify-center min-h-screen">
      <UCard class="max-w-md mx-auto">
        <TodoItem v-for="todo in (data ?? [])" :key="todo.id" :todo="todo" />
        <template #footer>
          <div class="flex gap-2">
            <UInput 
              type="text" 
              v-model="addTodoInput" 
              :disabled="isLoading"
              placeholder="Enter todo text"
            />
            <UButton 
              @click="handleAddTodo" 
              :disabled="isLoading || !addTodoInput.trim()"
              :loading="isLoading"
            >
              {{ isLoading ? 'Adding...' : 'Add Todo' }}
            </UButton>
          </div>
        </template>
      </UCard>
    </UContainer>
  </UApp>
</template>
