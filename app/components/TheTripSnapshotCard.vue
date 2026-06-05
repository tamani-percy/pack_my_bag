<script setup lang="ts">
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

import NumberFlow from '@number-flow/vue'
import type { Component } from 'vue'
import {formatLocalDateTime} from "../lib/dateUtil";

interface Props {
  title: string
  description?: string
  value: number
  suffix?: string
  icon?: Component
  iconClass?: string
  timestamp:string
}

withDefaults(defineProps<Props>(), {
  description: '',
  suffix: '',
  iconClass: 'text-primary',
  value: 0,
  timestamp: 'Jul 10, 2026 15:30'
})
</script>

<template>
  <Card>
    <CardHeader>
      <CardTitle>
        <div class="flex items-center justify-between gap-2">
         <div class="inline-flex items-center">
           <component
               v-if="icon"
               :is="icon"
               :class="iconClass"
           />
            &nbsp;
           <h1>{{ title }}</h1>
         </div>
          <p class="font-medium">{{formatLocalDateTime(timestamp)}}</p>
        </div>
      </CardTitle>

      <CardDescription v-if="description">
        {{ description }}
      </CardDescription>
    </CardHeader>

    <CardContent>
      <NumberFlow
          :value="value"
          :suffix="suffix"
          class="text-4xl font-bold tracking-tight"
      />
    </CardContent>
  </Card>
</template>