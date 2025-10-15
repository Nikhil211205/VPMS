"use client"

import type React from "react"
import { createContext, useContext, useMemo, useState } from "react"
import type { ParkingState, Slot, SlotStatus, SlotType, Txn, VehicleRecord, VehicleType } from "../types"
import { loadState, saveState, initState } from "../lib/storage"

type CheckInInput = { plate: string; vehicleType: VehicleType; preferred?: SlotType }
type CheckOutInput = { plate?: string; slotId?: number }

interface ParkingContextValue {
  state: ParkingState
  occupiedCount: number
  availableCount: number
  reservedCount: number
  revenueTotal: number
  checkIn: (input: CheckInInput) => { ok: true; slot: Slot } | { ok: false; error: string }
  checkOut: (input: CheckOutInput) => { ok: true; txn: Txn } | { ok: false; error: string }
  reserveSlot: (slotId: number) => void
  cancelReservation: (slotId: number) => void
  reset: () => void
}

const ParkingContext = createContext<ParkingContextValue | null>(null)

export function ParkingProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<ParkingState>(() => loadState() ?? initState())

  const derived = useMemo(() => {
    const occupied = state.slots.filter((s) => s.status === "occupied").length
    const reserved = state.slots.filter((s) => s.status === "reserved").length
    const available = state.slots.length - occupied - reserved
    const revenue = state.transactions.reduce((acc, t) => acc + t.amount, 0)
    return { occupied, reserved, available, revenue }
  }, [state])

  const persist = (next: ParkingState) => {
    setState(next)
    saveState(next)
  }

  function findAvailableSlot(preferred?: SlotType): Slot | undefined {
    if (preferred) {
      const match = state.slots.find((s) => s.status === "available" && s.type === preferred)
      if (match) return match
    }
    return state.slots.find((s) => s.status === "available")
  }

  function computeRatePerHour(vehicleType: VehicleType): number {
    const { rates } = state
    switch (vehicleType) {
      case "bike":
        return rates.bikePerHour
      case "truck":
        return rates.truckPerHour
      default:
        return rates.carPerHour
    }
  }

  function computeFee(vehicleType: VehicleType, checkInAt: number, checkOutAt: number): number {
    const { minFee, roundingMinutes } = state.rates
    const ms = Math.max(0, checkOutAt - checkInAt)
    const minutes = ms / 1000 / 60
    const rounded = Math.ceil(minutes / roundingMinutes) * roundingMinutes
    const hours = rounded / 60
    const fee = computeRatePerHour(vehicleType) * hours
    return Math.max(minFee, Math.round(fee * 100) / 100)
  }

  function checkIn(input: CheckInInput) {
    const plate = input.plate.trim().toUpperCase()
    if (!plate) return { ok: false as const, error: "Plate is required" }
    const already = state.slots.find((s) => s.vehiclePlate === plate && s.status === "occupied")
    if (already) return { ok: false as const, error: `Vehicle ${plate} is already parked in slot #${already.id}` }

    const slot = findAvailableSlot(input.preferred)
    if (!slot) return { ok: false as const, error: "No available slots" }

    const now = Date.now()

    const nextSlots = state.slots.map((s) =>
      s.id === slot.id ? { ...s, status: "occupied" as SlotStatus, vehiclePlate: plate, checkInAt: now } : s,
    )

    const existingVehicle = state.vehicles[plate]
    const updatedVehicle: VehicleRecord = existingVehicle
      ? {
          ...existingVehicle,
          type: input.vehicleType,
          history: [{ slotId: slot.id, checkInAt: now }, ...existingVehicle.history],
        }
      : { plate, type: input.vehicleType, history: [{ slotId: slot.id, checkInAt: now }] }

    const next: ParkingState = {
      ...state,
      slots: nextSlots,
      vehicles: { ...state.vehicles, [plate]: updatedVehicle },
    }
    persist(next)
    return { ok: true as const, slot: nextSlots.find((s) => s.id === slot.id)! }
  }

  function checkOut(input: CheckOutInput) {
    let targetSlot: Slot | undefined
    if (input.plate) {
      const plate = input.plate.trim().toUpperCase()
      targetSlot = state.slots.find((s) => s.vehiclePlate === plate && s.status === "occupied")
    } else if (input.slotId) {
      targetSlot = state.slots.find((s) => s.id === input.slotId && s.status === "occupied")
    }

    if (!targetSlot) return { ok: false as const, error: "No occupied slot found for given input" }
    if (!targetSlot.vehiclePlate || !targetSlot.checkInAt) return { ok: false as const, error: "Corrupt slot state" }

    const plate = targetSlot.vehiclePlate
    const vehicle = state.vehicles[plate]
    if (!vehicle) return { ok: false as const, error: "Vehicle record missing" }

    const now = Date.now()
    const amount = computeFee(vehicle.type, targetSlot.checkInAt, now)

    const nextSlots = state.slots.map((s) =>
      s.id === targetSlot!.id ? { ...s, status: "available", vehiclePlate: undefined, checkInAt: undefined } : s,
    )

    // Update top-most history item that matches this slot/checkIn
    const nextHistory = [...vehicle.history]
    const idx = nextHistory.findIndex(
      (h) => !h.checkOutAt && h.slotId === targetSlot!.id && h.checkInAt === targetSlot!.checkInAt,
    )
    if (idx >= 0) {
      nextHistory[idx] = { ...nextHistory[idx], checkOutAt: now, amount }
    } else {
      nextHistory.unshift({ slotId: targetSlot.id, checkInAt: targetSlot.checkInAt, checkOutAt: now, amount })
    }

    const txn: Txn = {
      id: `${plate}-${targetSlot.id}-${now}`,
      plate,
      slotId: targetSlot.id,
      checkInAt: targetSlot.checkInAt,
      checkOutAt: now,
      amount,
    }

    const next: ParkingState = {
      ...state,
      slots: nextSlots,
      vehicles: { ...state.vehicles, [plate]: { ...vehicle, history: nextHistory } },
      transactions: [txn, ...state.transactions],
    }
    persist(next)
    return { ok: true as const, txn }
  }

  function reserveSlot(slotId: number) {
    const slot = state.slots.find((s) => s.id === slotId)
    if (!slot || slot.status !== "available") return
    const nextSlots = state.slots.map((s) => (s.id === slotId ? { ...s, status: "reserved" as SlotStatus } : s))
    persist({ ...state, slots: nextSlots })
  }

  function cancelReservation(slotId: number) {
    const slot = state.slots.find((s) => s.id === slotId)
    if (!slot || slot.status !== "reserved") return
    const nextSlots = state.slots.map((s) => (s.id === slotId ? { ...s, status: "available" as SlotStatus } : s))
    persist({ ...state, slots: nextSlots })
  }

  function reset() {
    persist(initState())
  }

  const value: ParkingContextValue = {
    state,
    occupiedCount: derived.occupied,
    reservedCount: derived.reserved,
    availableCount: derived.available,
    revenueTotal: derived.revenue,
    checkIn,
    checkOut,
    reserveSlot,
    cancelReservation,
    reset,
  }

  return <ParkingContext.Provider value={value}>{children}</ParkingContext.Provider>
}

export function useParking() {
  const ctx = useContext(ParkingContext)
  if (!ctx) throw new Error("useParking must be used within ParkingProvider")
  return ctx
}
