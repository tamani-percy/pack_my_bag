<script setup lang="ts">
import {Card, CardContent,} from '@/components/ui/card'
import {Luggage} from "@lucide/vue";
import TheModeToggle from "@/components/TheModeToggle.vue";
</script>

<template>
    <div class="flex justify-center">
      <Card class="w-full overflow-hidden md:w-2/3">
        <CardContent>
          <div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div class="flex min-w-0 flex-col">
             <div class="flex min-w-0 items-center gap-2">
               <Luggage class="shrink-0 bg-red-500 p-1 rounded-lg" :size="40"/>
               <h1 class="min-w-0 text-xl font-bold">PACK MY BAG <span class="text-red-500">.</span></h1>
             </div>
              <p class="mt-2 px-1 text-sm sm:text-base">Got a trip planned? Enter your destination and get a packing checklist.</p>
            </div>
            <div class="shrink-0 self-end sm:self-start">
              <TheModeToggle/>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
</template>
