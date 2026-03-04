<script setup lang="ts">
import type { Todo } from '@/shared/schemas'
import { Effect } from 'effect'
import { RpcClient } from 'effect/unstable/rpc'
import { AsyncResult } from 'effect/unstable/reactivity'
import { TodoRpc } from '@/shared/rpc'

const props = defineProps<{
  todo: Todo
}>()

const completed = ref(props.todo.completed)

const updateTodo = useEffectMutation(
  ["todos"],
  (input: { id: string; completed: boolean }) =>
    Effect.flatMap(RpcClient.make(TodoRpc), (client) => client.updateTodo(input)),
)

const deleteTodo = useEffectMutation(
  ["todos"],
  (id: string) =>
    Effect.flatMap(RpcClient.make(TodoRpc), (client) => client.deleteTodo({ id })),
)

const handleUpdateTodo = () => {
  updateTodo.execute({ id: props.todo.id, completed: completed.value })
}

const handleDeleteTodo = () => {
  deleteTodo.execute(props.todo.id)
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
      :loading="AsyncResult.isWaiting(deleteTodo.result.value)"
      @click="handleDeleteTodo"
    />
  </div>
</template>
