<script setup lang="ts">
import {Card, CardContent} from '@/components/ui/card'
import type {LucideIcon} from "@lucide/vue";
import {Shirt} from "@lucide/vue";
import CardHeader from "@/components/ui/card/CardHeader.vue";
import CardTitle from "@/components/ui/card/CardTitle.vue";
import {Separator} from '@/components/ui/separator'
import type {PackingItem} from "@/lib/packing";

interface Props {
  title?: string,
  titleIcon?: LucideIcon
  packingListItems?: PackingListItem[],
}

type PackingListItem = PackingItem

withDefaults(defineProps<Props>(), {
  title: 'CLOTHING',
  packingListItems: () => [
    {
      item: 'Long-sleeve shirts',
      category: 'Clothing',
      urgency: 'must',
      icon: Shirt,
      necessity: "MUST_PACK",
      necessityClass: "bg-red-500"
    },
    {
      item: 'Trousers/jeans',
      category: 'Clothing',
      urgency: 'should',
      icon: Shirt,
      necessity: "GOOD_IDEA",
      necessityClass: "bg-orange-500"
    },
    {
      item: 'Light jacket',
      category: 'Clothing',
      urgency: 'maybe',
      icon: Shirt,
      necessity: "MAYBE",
      necessityClass: "bg-green-500"
    },
  ]
})
</script>

<template>
  <Card>
    <CardHeader>
      <CardTitle>
        <component
            v-if="titleIcon"
            :is="titleIcon"
        />
        <h1>{{ title }}</h1>
      </CardTitle>
    </CardHeader>
    <CardContent>
      <div
          v-for="(packingListItem, index) in packingListItems"
          :key="index"
          class="space-y-2"
      >
        <div class="flex items-center justify-between mt-2">
          <div class="flex items-center gap-2">
              <span
                  :class="packingListItem.necessityClass"
                  class="w-2 h-2 rounded-full"
                  :title="packingListItem.necessity"
              />
            <component
                v-if="packingListItem.icon"
                :is="packingListItem.icon"
                class="w-4 h-4"
            />
            <p>{{ packingListItem.item }}</p>
          </div>
        </div>
        <Separator/>
      </div>
    </CardContent>
  </Card>
</template>
