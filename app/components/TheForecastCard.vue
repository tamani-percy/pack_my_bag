<script setup lang="ts">
import {Card, CardContent} from '@/components/ui/card'
import {computed} from "vue";

interface Props {
  date: string
  icon: string,
  precipitation_probability: number,
  temp_min: number,
  temp_max: number
}

const props = withDefaults(defineProps<Props>(), {
  date: "MONDAY",
  icon: "https://cdn.weather-ai.co/icons/default/1_mainly_clear_day.svg",
  precipitation_probability: 19,
  temp_min: 17.5,
  temp_max: 28.7
})

const dayOfWeek = computed(() => {
  const match = props.date.match(/^(\d{4})-(\d{2})-(\d{2})$/)

  if (!match) {
    return props.date
  }

  const [, yearString, monthString, dayString] = match
  const year = Number(yearString)
  const month = Number(monthString)
  const day = Number(dayString)
  const date = new Date(year, month - 1, day)

  if (Number.isNaN(date.getTime())) {
    return props.date
  }

  return new Intl.DateTimeFormat(undefined, {weekday: 'long'}).format(date).toUpperCase()
})
</script>

<template>
  <Card class="w-[130px]">
    <CardContent>
      <div class="flex-col flex justify-center items-center">
        <h1 class="text-sm mb-2">{{ dayOfWeek }}</h1>
        <img :src="icon" alt="Weather icon" class="w-14 h-14">
        <h1 class="text-base font-bold">{{ (temp_max + temp_max) / 2}}°</h1>
        <h1 class="text-base">{{precipitation_probability}}%</h1>
      </div>
    </CardContent>
  </Card>
</template>
