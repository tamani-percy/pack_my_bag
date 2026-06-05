import type { LucideIcon } from "@lucide/vue"
import {
  BatteryCharging,
  BriefcaseMedical,
  Bug,
  Droplet,
  IdCard,
  Pill,
  Plug,
  Shirt,
  Smartphone,
  Snowflake,
  SportShoe,
  Sun,
  Umbrella,
  Wind,
} from "@lucide/vue"
import type { WeatherAiGeo } from "@/api/interfaces/weatheraigeo.interface"

export type Urgency = "must" | "should" | "maybe"

export type Category =
  | "Clothing"
  | "Footwear"
  | "Rain gear"
  | "Sun protection"
  | "Cold weather"
  | "Essentials"
  | "Health & comfort"

export interface PackingItem {
  item: string
  category: Category
  urgency: Urgency
  icon: LucideIcon
  necessity: string
  necessityClass: string
}

export interface TripSignals {
  avgMax: number
  avgMin: number
  avgRain: number
  maxRain: number
  avgWind: number
  maxUv: number
  numDays: number
  mainCondition: string
}

export interface PackingResult {
  items: PackingItem[]
  verdict: string
  signals: TripSignals
}

export interface PackingCategoryCard {
  category: Category
  icon: LucideIcon
  items: PackingItem[]
}

const categoryIcons: Record<Category, LucideIcon> = {
  "Clothing": Shirt,
  "Footwear": SportShoe,
  "Rain gear": Umbrella,
  "Sun protection": Sun,
  "Cold weather": Snowflake,
  "Essentials": IdCard,
  "Health & comfort": Pill,
}

const urgencyLabels: Record<Urgency, string> = {
  must: "MUST_PACK",
  should: "GOOD_IDEA",
  maybe: "MAYBE",
}

const urgencyClasses: Record<Urgency, string> = {
  must: "bg-red-500",
  should: "bg-orange-500",
  maybe: "bg-green-500",
}

const categoryOrder: Category[] = [
  "Clothing",
  "Footwear",
  "Rain gear",
  "Sun protection",
  "Cold weather",
  "Essentials",
  "Health & comfort",
]

const mean = (values: number[]) =>
  values.length ? values.reduce((total, value) => total + value, 0) / values.length : 0

const max = (values: number[]) => (values.length ? Math.max(...values) : 0)

function packingItem(
  item: string,
  category: Category,
  urgency: Urgency,
  icon: LucideIcon,
): PackingItem {
  return {
    item,
    category,
    urgency,
    icon,
    necessity: urgencyLabels[urgency],
    necessityClass: urgencyClasses[urgency],
  }
}

export function deriveSignals(weatherGeo: WeatherAiGeo): TripSignals {
  const days = weatherGeo.daily

  return {
    avgMax: mean(days.map((day) => day.temp_max)),
    avgMin: mean(days.map((day) => day.temp_min)),
    avgRain: mean(days.map((day) => day.precipitation_probability)),
    maxRain: max(days.map((day) => day.precipitation_probability)),
    avgWind: mean(days.map((day) => day.wind_max)),
    maxUv: max(weatherGeo.hourly.map((hour) => hour.uv_index)),
    numDays: days.length,
    mainCondition: days[0]?.condition_code ?? "mixed",
  }
}

function checkTemperature(signals: TripSignals): PackingItem[] {
  const { avgMax, avgMin, numDays } = signals
  const items: PackingItem[] = []

  if (avgMax >= 28) {
    items.push(packingItem("Light t-shirts / tops", "Clothing", "must", Shirt))
    items.push(packingItem("Shorts or light trousers", "Clothing", "must", Shirt))
    items.push(packingItem("Breathable underwear", "Clothing", "must", Shirt))
    items.push(packingItem("Swimwear", "Clothing", "should", Shirt))
    items.push(packingItem("Light jacket for evenings", "Clothing", "maybe", Shirt))
    items.push(packingItem("Sandals or open shoes", "Footwear", "must", SportShoe))
    items.push(packingItem("Comfortable walking shoes", "Footwear", "should", SportShoe))
  } else if (avgMax >= 20) {
    items.push(packingItem("T-shirts and light tops", "Clothing", "must", Shirt))
    items.push(packingItem("Trousers or jeans", "Clothing", "must", Shirt))
    items.push(packingItem("Light sweater or hoodie", "Clothing", "should", Shirt))
    items.push(packingItem("Comfortable walking shoes", "Footwear", "must", SportShoe))
    items.push(packingItem("Sandals", "Footwear", "maybe", SportShoe))
  } else if (avgMax >= 13) {
    items.push(packingItem("Long-sleeve shirts", "Clothing", "must", Shirt))
    items.push(packingItem("Trousers / jeans", "Clothing", "must", Shirt))
    items.push(packingItem("Mid-layer fleece or sweater", "Clothing", "must", Shirt))
    items.push(packingItem("Light jacket", "Clothing", "should", Shirt))
    items.push(packingItem("Comfortable walking shoes", "Footwear", "must", SportShoe))
    items.push(packingItem("Waterproof shoes", "Footwear", "should", SportShoe))
  } else {
    items.push(packingItem("Thermal base layers", "Clothing", "must", Shirt))
    items.push(packingItem("Thick sweaters / knitwear", "Clothing", "must", Shirt))
    items.push(packingItem("Heavy coat or parka", "Clothing", "must", Shirt))
    items.push(packingItem("Warm socks, multiple pairs", "Clothing", "must", Shirt))
    items.push(packingItem("Warm waterproof boots", "Footwear", "must", SportShoe))
    items.push(packingItem("Thick-soled shoes", "Footwear", "should", SportShoe))
  }

  if (avgMin < 3) {
    items.push(packingItem("Wool hat / beanie", "Cold weather", "must", Snowflake))
    items.push(packingItem("Gloves", "Cold weather", "must", Snowflake))
    items.push(packingItem("Scarf", "Cold weather", "must", Snowflake))
    items.push(packingItem("Hand warmers", "Cold weather", "should", Snowflake))
  } else if (avgMax < 13) {
    items.push(packingItem("Wool hat / beanie", "Cold weather", "must", Snowflake))
    items.push(packingItem("Gloves", "Cold weather", "must", Snowflake))
    items.push(packingItem("Scarf", "Cold weather", "should", Snowflake))
  }

  if (numDays >= 7) {
    items.push(packingItem("Extra outfit per 3 days", "Clothing", "should", Shirt))
  }

  return items
}

function checkRain(signals: TripSignals): PackingItem[] {
  const items: PackingItem[] = []

  if (signals.avgRain >= 40) {
    items.push(packingItem("Rain jacket / poncho", "Rain gear", "must", Umbrella))
    items.push(packingItem("Compact umbrella", "Rain gear", "must", Umbrella))
    items.push(packingItem("Waterproof bag cover", "Rain gear", "should", Umbrella))
    items.push(packingItem("Quick-dry trousers", "Rain gear", "should", Umbrella))
  } else if (signals.avgRain >= 20) {
    items.push(packingItem("Compact umbrella", "Rain gear", "should", Umbrella))
    items.push(packingItem("Light rain jacket", "Rain gear", "should", Umbrella))
  } else {
    items.push(packingItem("Packable rain layer", "Rain gear", "maybe", Umbrella))
  }

  return items
}

function checkSun(signals: TripSignals): PackingItem[] {
  const isSunny = (signals.avgMax >= 22 && signals.avgRain < 30) || signals.maxUv >= 6
  const isWarm = signals.avgMax >= 20
  const items: PackingItem[] = []

  if (isSunny) {
    items.push(packingItem("Sunscreen SPF 30+", "Sun protection", "must", Sun))
    items.push(packingItem("Sunglasses", "Sun protection", "must", Sun))
    items.push(packingItem("Hat or cap", "Sun protection", "must", Sun))

    if (signals.avgMax >= 28 || signals.maxUv >= 8) {
      items.push(packingItem("Aloe vera / after-sun", "Sun protection", "should", Sun))
    }
  } else if (isWarm) {
    items.push(packingItem("Sunscreen SPF 30+", "Sun protection", "should", Sun))
    items.push(packingItem("Sunglasses", "Sun protection", "should", Sun))
  }

  return items
}

function checkWind(signals: TripSignals, existing: PackingItem[]): PackingItem[] {
  const items: PackingItem[] = []

  if (signals.avgWind >= 30) {
    items.push(packingItem("Windproof outer layer", "Clothing", "should", Wind))

    const hat = existing.find((item) => item.item === "Hat or cap")
    if (hat) {
      hat.urgency = "must"
      hat.necessity = urgencyLabels.must
      hat.necessityClass = urgencyClasses.must
    }
  }

  return items
}

function checkTripLength(signals: TripSignals): PackingItem[] {
  if (signals.numDays >= 7) {
    return [packingItem("Power bank", "Essentials", "should", BatteryCharging)]
  }

  return []
}

function essentials(): PackingItem[] {
  return [
    packingItem("Passport / ID", "Essentials", "must", IdCard),
    packingItem("Phone + charger", "Essentials", "must", Smartphone),
    packingItem("Travel adapter", "Essentials", "must", Plug),
    packingItem("Reusable water bottle", "Essentials", "should", Droplet),
    packingItem("Medications", "Health & comfort", "must", Pill),
    packingItem("Hand sanitiser", "Health & comfort", "should", Droplet),
  ]
}

function buildVerdict(signals: TripSignals): string {
  const parts: string[] = []

  if (signals.avgMax >= 28) {
    parts.push("It is going to be hot, so pack light, breathable fabrics and plenty of sun protection.")
  } else if (signals.avgMax >= 20) {
    parts.push("Warm and pleasant weather ahead. Layers will help with cooler evenings.")
  } else if (signals.avgMax >= 13) {
    parts.push("Mild weather ahead. A good mid-layer should cover most situations.")
  } else {
    parts.push("Cold weather is likely. Thermals and a proper coat are non-negotiable.")
  }

  if (signals.avgRain >= 40) {
    parts.push("Rain is likely on several days, so prioritize proper rain gear.")
  } else if (signals.avgRain >= 20) {
    parts.push("There is a reasonable chance of showers, so a compact umbrella is worth the space.")
  }

  if (signals.maxUv >= 6) {
    parts.push("UV levels look high enough to make sun protection important.")
  }

  if (signals.avgWind >= 30) {
    parts.push("Expect windy conditions; a windproof layer will make a real difference.")
  }

  if (signals.numDays >= 7) {
    parts.push(`At ${signals.numDays} days, consider laundry rather than packing a fresh outfit for every day.`)
  }

  return parts.join(" ")
}

export function generatePackingList(weatherGeo: WeatherAiGeo): PackingResult {
  const signals = deriveSignals(weatherGeo)
  const clothingItems = checkTemperature(signals)
  const rainItems = checkRain(signals)
  const sunItems = checkSun(signals)
  const windItems = checkWind(signals, [...clothingItems, ...sunItems])
  const lengthItems = checkTripLength(signals)
  const alwaysItems = essentials()

  if (signals.avgMax >= 28) {
    alwaysItems.push(packingItem("Insect repellent", "Health & comfort", "should", Bug))
  }

  if (signals.avgRain >= 40 || signals.avgMax >= 28) {
    alwaysItems.push(packingItem("Blister plasters", "Health & comfort", "maybe", BriefcaseMedical))
  }

  return {
    items: [
      ...clothingItems,
      ...rainItems,
      ...sunItems,
      ...windItems,
      ...lengthItems,
      ...alwaysItems,
    ],
    verdict: buildVerdict(signals),
    signals,
  }
}

export function buildPackingCategoryCards(weatherGeo: WeatherAiGeo): PackingCategoryCard[] {
  const result = generatePackingList(weatherGeo)

  return categoryOrder
    .map((category) => ({
      category,
      icon: categoryIcons[category],
      items: result.items.filter((item) => item.category === category),
    }))
    .filter((card) => card.items.length > 0)
}
