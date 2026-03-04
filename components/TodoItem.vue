<script setup lang="ts">
import type { Todo } from '@/shared/schemas'

const client = useTodoClient()

const props = defineProps<{
  todo: Todo
}>()

const emit = defineEmits<{
  delete: [id: string]
}>()

const completed = ref(props.todo.completed)

const updateTodo = useEffectMutation(
  ["todos"],
  (input: { id: string; completed: boolean }) => client.updateTodo(input),
)

const handleUpdateTodo = () => {
  updateTodo.execute({ id: props.todo.id, completed: completed.value })
}
</script>

<template>
  <div class="flex items-center gap-2">
    <UCheckbox
      v-model="completed"
      @update:model-value="handleUpdateTodo"
    />
    <span :class="{ 'line-through': completed }" class="grow">
      {{ todo.text }}
    </span>
    <UButton
      icon="i-heroicons-trash"
      variant="ghost"
      color="neutral"
      size="xs"
      @click="emit('delete', todo.id)"
    />
  </div>
</template>
