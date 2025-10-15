export type VehicleType = "Car" | "Bike" | "Truck" // ✅ Capitalized
export type SlotType = "regular" | "ev" | "accessible"
export type SlotStatus = "available" | "occupied" | "reserved"

export interface Slot {
  id: number
  type: SlotType
  status: SlotStatus
  vehiclePlate?: string
  checkInAt?: number
}

export interface VehicleRecord {
  plate: string
  type: VehicleType
  history: Array<{
    slotId: number
    checkInAt: number
    checkOutAt?: number
    amount?: number
  }>
}

export interface Txn {
  id: string
  plate: string
  slotId: number
  checkInAt: number
  checkOutAt: number
  amount: number
}

export interface Rates {
  bikePerHour: number
  carPerHour: number
  truckPerHour: number
  minFee: number
  roundingMinutes: number
}

export interface ParkingState {
  slots: Slot[]
  vehicles: Record<string, VehicleRecord>
  transactions: Txn[]
  rates: Rates
}
