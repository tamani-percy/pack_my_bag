<script setup lang="ts">
import {
  CheckIcon,
  ChevronsUpDownIcon,
  Loader2,
  MessageCircleWarning,
  Plane,
  RotateCcw,
  SignpostBig,
  Thermometer,
  Wind
} from "@lucide/vue";
import * as z from 'zod'
import {useForm} from "vee-validate";
import {toTypedSchema} from '@vee-validate/zod'
import {computed, type ComponentPublicInstance, type Ref, ref, watch} from "vue";
import {refDebounced} from "@vueuse/core";
import Autoplay from 'embla-carousel-autoplay'
import {Button} from "@/components/ui/button";
import {Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious} from "@/components/ui/carousel";
import {Card, CardContent} from "@/components/ui/card";
import {Command, CommandInput, CommandList} from "@/components/ui/command";
import {Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger} from "@/components/ui/drawer";
import {FormControl, FormField, FormItem, FormLabel, FormMessage} from "@/components/ui/form";
import {Input} from "@/components/ui/input";
import {Popover, PopoverContent, PopoverTrigger} from "@/components/ui/popover";
import {Spinner} from "@/components/ui/spinner";
import {getWeatherGeo} from "../api/services/WeatherAiService";
import type {WeatherAiGeo} from "../api/interfaces/weatheraigeo.interface";
import type {OpenStreetMap} from "../api/interfaces/openstreetmap.interface";
import {searchLocation} from "../composables/useLocationSearch";
import {buildPackingCategoryCards, generatePackingList} from "../lib/packing";
import {cn} from "../lib/utils";

const isDrawerOpen: Ref<boolean> = ref<boolean>(false)
const drawerRef = ref<ComponentPublicInstance | null>(null)
const isPopoverOpen: Ref<boolean> = ref<boolean>(false)
const isWeatherGeoLoading: Ref<boolean> = ref<boolean>(false)
const value: Ref<number> = ref<number>(0)
const locations: Ref<OpenStreetMap[]> = ref<OpenStreetMap[]>([])
const weatherGeo: Ref<WeatherAiGeo | undefined> = ref<WeatherAiGeo | undefined>(undefined)
const searchTerm = ref('')
const selectedLabel: Ref<OpenStreetMap | undefined> = ref<OpenStreetMap>()
const searchTermDebounced = refDebounced(searchTerm, 300)
const isSearchLocationLoading = ref(false)
let searchRequestId = 0

const packingResult = computed(() => weatherGeo.value ? generatePackingList(weatherGeo.value) : undefined)
const packingCards = computed(() => weatherGeo.value ? buildPackingCategoryCards(weatherGeo.value) : [])

const formSchema = toTypedSchema(z.object({
  destination: z.object({
    place_id: z.number(),
    name: z.string(),
    lon: z.string(),
    lat: z.string(),
    address: z.object({
      state: z.string().optional(),
      country: z.string().optional(),
    }),
  }, {message: "Please select a destination"}),
  days: z.coerce.number().min(1, "Minimum of 1 day is required"),
}))

const form = useForm({
  validationSchema: formSchema,
})

watch(searchTermDebounced, async (query) => {
  const requestId = ++searchRequestId
  const normalizedQuery = query?.trim()

  if (!normalizedQuery) {
    locations.value = [];
    return
  }

  isSearchLocationLoading.value = true

  try {
    const results = await searchLocation(normalizedQuery)

    if (requestId === searchRequestId) {
      locations.value = results
    }
  } catch {
    if (requestId === searchRequestId) {
      locations.value = []
    }
  } finally {
    if (requestId === searchRequestId) {
      isSearchLocationLoading.value = false
    }
  }
})

function selectLocation(location: OpenStreetMap) {
  value.value = location.place_id
  selectedLabel.value = location
  form.setFieldValue('destination', location)
  isPopoverOpen.value = false
}

function resetTrip() {
  searchRequestId++
  weatherGeo.value = undefined
  isWeatherGeoLoading.value = false
  isSearchLocationLoading.value = false
  locations.value = []
  searchTerm.value = ''
  selectedLabel.value = undefined
  value.value = 0
  form.resetForm()
}

const onSubmit = form.handleSubmit(async (values) => {
  weatherGeo.value = undefined
  isWeatherGeoLoading.value = true
  try {
    weatherGeo.value = await getWeatherGeo(values.destination.lat, values.destination.lon, values.days)
    isDrawerOpen.value = false
  } catch (e) {
    console.error(`Error is: ${e}`)
  } finally {
    isWeatherGeoLoading.value = false
  }
})

</script>

<template>
  <div class="flex justify-center">
    <Drawer ref="drawerRef" v-model:open="isDrawerOpen">
      <DrawerTrigger>
        <Button class="mt-5">
          <Plane/>
          I Wanna Plan!!
        </Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle class="text-center">Time to plan</DrawerTitle>
        </DrawerHeader>
        <div class="flex justify-center items-center pb-10">
          <form @submit="onSubmit" class="flex justify-center md:items-center p-3 flex-col w-full space-y-6">
            <FormField v-slot="_fieldSlot" name="destination">
              <FormItem>
                <FormLabel>Destination</FormLabel>
                <FormControl>
                  <Popover v-model:open="isPopoverOpen">
                    <PopoverTrigger as-child>
                      <Button type="button" variant="outline" role="combobox" :aria-expanded="isPopoverOpen"
                              class="w-full md:w-[500px] justify-between">
                        {{ selectedLabel?.name || 'Select a location...' }}
                        <ChevronsUpDownIcon class="ml-2 h-4 w-4 shrink-0 opacity-50"/>
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent class="w-full p-0">
                      <Command>
                        <CommandInput v-model="searchTerm" placeholder="Search location..."/>
                        <CommandList>
                          <template v-if="isSearchLocationLoading">
                            <div class="flex items-center justify-center gap-2 py-4">
                              <Loader2 class="h-4 w-4 animate-spin text-muted-foreground"/>
                              <span class="text-sm text-muted-foreground">Searching...</span>
                            </div>
                          </template>
                          <template v-else>
                            <div v-if="searchTerm.trim() && locations.length === 0" class="py-6 text-center text-sm">
                              No location found.
                            </div>
                            <div v-else class="p-1">
                              <button
                                  v-for="location in locations"
                                  :key="location.place_id"
                                  type="button"
                                  class="relative flex w-full cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-left text-sm outline-hidden hover:bg-accent hover:text-accent-foreground"
                                  @click="selectLocation(location)"
                              >
                                <CheckIcon
                                    :class="cn('mr-2 h-4 w-4', value === location.place_id ? 'opacity-100' : 'opacity-0')"/>
                                <span>
                                  {{ location?.name }}, {{ location?.address.state }}, {{ location?.address?.country }}
                                </span>
                              </button>
                            </div>
                          </template>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </FormControl>
                <FormMessage/>
              </FormItem>
            </FormField>
            <FormField v-slot="fieldSlot" name="days">
              <FormItem>
                <FormLabel>Days there</FormLabel>
                <FormControl>
                  <Input type="number" placeholder="Enter number of days you'll be there for"
                         v-bind="fieldSlot?.componentField ?? {}"
                         class="w-full md:w-72"/>
                </FormControl>
                <FormMessage/>
              </FormItem>
            </FormField>
            <Button type="submit" :disabled="isWeatherGeoLoading" class="w-fit">
              <Spinner v-if="isWeatherGeoLoading"/>
              PACK A BAG
            </Button>
          </form>
        </div>
      </DrawerContent>
    </Drawer>
  </div>
  <div v-if="isWeatherGeoLoading" class="mt-10 flex items-center justify-center gap-2 py-10 text-muted-foreground">
    <Spinner/>
    <span class="text-sm">Loading your trip weather...</span>
  </div>
  <template v-else-if="weatherGeo">
    <div class="mt-10 flex justify-end">
      <Button type="button" variant="outline" @click="resetTrip">
        <RotateCcw/>
        Reset
      </Button>
    </div>
    <div class="mt-10">
      <h1>TRIP SNAPSHOT - {{ selectedLabel?.name?.toUpperCase() || 'YOUR TRIP' }}</h1>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-2">
        <TheTripSnapshotCard
            title="Temperature"
            description="Curious about today's temperature? Don't worry."
            :value="weatherGeo.current.temperature"
            suffix=" ℃"
            :icon="Thermometer"
            icon-class="text-red-500"
            :timestamp="weatherGeo.current.time"
        />
        <TheTripSnapshotCard
            title="Wind Speed"
            description="Feel like flying? Take a look at the wind speed."
            :value="weatherGeo.current.wind_speed"
            suffix=" m/s"
            :icon="Wind"
            icon-class="text-blue-500"
            :timestamp="weatherGeo.current.time"
        />
        <TheTripSnapshotCard
            title="Wind Direction"
            description="Wanna know which direction the wind hails from?"
            :value="weatherGeo.current.wind_direction"
            suffix=" °"
            :icon="SignpostBig"
            icon-class="text-green-500"
            :timestamp="weatherGeo.current.time"
        />
      </div>
    </div>
    <div class="mt-10">
      <h1>{{ weatherGeo.daily.length }}-DAY FORECAST</h1>
      <Carousel
          class="relative w-full"
          :opts="{
          align: 'start',
        }"
          :plugins="[Autoplay({
          delay: 2000,
        })]"
      >
        <CarouselContent>
          <CarouselItem v-for="day in weatherGeo.daily" :key="day.date" class="md:basis-1/2 lg:basis-1/5">
            <TheForecastCard
                :date="day.date"
                :icon="day.icon"
                :precipitation_probability="day.precipitation_probability"
                :temp_min="day.temp_min"
                :temp_max="day.temp_max"
            />
          </CarouselItem>
        </CarouselContent>
        <CarouselPrevious/>
        <CarouselNext/>
      </Carousel>
    </div>
    <div class="mt-10">
      <h1>YOUR PACKING LIST</h1>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-2">
        <ThePackingListCard
            v-for="packingCard in packingCards"
            :key="packingCard.category"
            :title="packingCard.category.toUpperCase()"
            :title-icon="packingCard.icon"
            :packing-list-items="packingCard.items"
        />
      </div>
      <Card class="mt-5">
        <CardContent>
          <MessageCircleWarning class="text-green-500"/>
          <p v-if="packingResult" class="mt-2 text-sm text-muted-foreground">
            {{ packingResult.verdict }}
          </p>
        </CardContent>
      </Card>
    </div>
  </template>
</template>
