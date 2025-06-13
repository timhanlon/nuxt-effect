<script setup lang="ts">
import type { Todo } from '@/shared/schemas'
import { Effect } from 'effect'
const { updateTodo } = useTodoClient()

const props = defineProps<{
  todo: Todo
}>()

const completed = ref(props.todo.completed)

const handleUpdateTodo = () => {
  updateTodo({
    id: props.todo.id,
    completed: completed.value,
  }).pipe(
    Effect.runPromise,
  )
}
</script>

<template>
  <div class="flex items-center gap-2">
    <UCheckbox
      v-model="completed"
      @update:model-value="handleUpdateTodo"
    />
    <span :class="{ 'line-through': completed }">
      {{ todo.text }}
    </span>
  </div>
</template>