import type { ParkingState, Slot, SlotType, Rates } from "../types"

const STORAGE_KEY = "parking_state_v1"

export function loadState(): ParkingState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw) as ParkingState
  } catch {
    return null
  }
}

export function saveState(state: ParkingState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

function createSlots(total: number): Slot[] {
  // Simple distribution: 70% regular, 20% EV, 10% accessible
  const counts = {
    regular: Math.round(total * 0.7),
    ev: Math.round(total * 0.2),
    accessible: total - Math.round(total * 0.7) - Math.round(total * 0.2),
  } as Record<SlotType, number>

  const slots: Slot[] = []
  let id = 1
  ;(["regular", "ev", "accessible"] as SlotType[]).forEach((type) => {
    for (let i = 0; i < counts[type]; i++) {
      slots.push({ id: id++, type, status: "available" })
    }
  })

  // Sort by id
  return slots.sort((a, b) => a.id - b.id)
}

export function defaultRates(): Rates {
  return {
    bikePerHour: 3,
    carPerHour: 5,
    truckPerHour: 8,
    minFee: 2,
    roundingMinutes: 15,
  }
}

export function initState(totalSlots = 40): ParkingState {
  return {
    slots: createSlots(totalSlots),
    vehicles: {},
    transactions: [],
    rates: defaultRates(),
  }
}
