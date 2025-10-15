"use client"

import type React from "react"
import { useId, useState } from "react"
import { useParking } from "../context/parking-context"
import type { SlotType, VehicleType } from "../types"

export default function CheckInForm() {
  const plateId = useId()
  const typeId = useId()
  const prefId = useId()
  const { checkIn } = useParking()

  const [plate, setPlate] = useState("")
  const [vehicleType, setVehicleType] = useState<VehicleType>("car")
  const [preferred, setPreferred] = useState<SlotType | "">("")
  const [plateError, setPlateError] = useState("")

  // ✅ Validate plate format: AAnnAAnnnn (e.g., TN37AA1023)
  function validatePlate(value: string): boolean {
    const pattern = /^[A-Z]{2}\d{2}[A-Z]{2}\d{4}$/
    return pattern.test(value)
  }

  function handlePlateChange(e: React.ChangeEvent<HTMLInputElement>) {
    // Convert to uppercase and remove invalid characters
    const value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "")
    const limited = value.slice(0, 10) // limit to 10 chars
    setPlate(limited)

    // Live validation feedback
    if (limited.length === 10 && !validatePlate(limited)) {
      setPlateError("Invalid format. Use AAnnAAnnnn (e.g., TN37AA1023)")
    } else if (limited.length > 0 && limited.length < 10) {
      setPlateError("Plate must be exactly 10 characters")
    } else {
      setPlateError("")
    }
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault()

    // Final validation before submitting
    if (!validatePlate(plate)) {
      setPlateError("Invalid plate format. Use format like TN37AA1023")
      return
    }

    const res = checkIn({ plate, vehicleType, preferred: preferred || undefined })
    if (!res.ok) {
      alert(res.error)
      return
    }

    alert(`✅ Vehicle ${plate} checked in to slot #${res.slot.id}`)
    setPlate("")
    setPreferred("")
    setVehicleType("car")
    setPlateError("")
  }

  const isPlateValid = plate.length === 10 && validatePlate(plate)

  return (
    <section id="check-in" className="card" aria-label="Check In">
      <h2 className="text-balance">Check In</h2>
      <form className="form" onSubmit={onSubmit}>
        
        {/* Vehicle Plate Input */}
        <div className="field">
          <label htmlFor={plateId}>Vehicle Plate</label>
          <input
            id={plateId}
            placeholder="e.g., TN37AA1023"
            value={plate}
            onChange={handlePlateChange}
            required
            maxLength={10}
            aria-describedby={`${plateId}-hint ${plateError ? `${plateId}-error` : ''}`}
            aria-invalid={plateError ? "true" : "false"}
            style={{
              borderColor: plateError ? '#dc2626' : plate && isPlateValid ? '#16a34a' : undefined
            }}
          />
          <div id={`${plateId}-hint`} className="helper">
            Format: <strong>AAnnAAnnnn</strong> → 2 letters, 2 digits, 2 letters, 4 digits (e.g., TN37AA1023)
          </div>
          {plateError && (
            <div id={`${plateId}-error`} className="helper" style={{ color: '#dc2626' }}>
              {plateError}
            </div>
          )}
        </div>

        {/* Vehicle Type */}
        <div className="field">
          <label htmlFor={typeId}>Vehicle Type</label>
          <select
            id={typeId}
            value={vehicleType}
            onChange={(e) => setVehicleType(e.target.value as VehicleType)}
          >
            <option value="car">Car</option>
            <option value="bike">Bike</option>
            <option value="truck">Truck</option>
          </select>
        </div>

        {/* Preferred Slot */}
        <div className="field">
          <label htmlFor={prefId}>Preferred Slot Type (optional)</label>
          <select
            id={prefId}
            value={preferred}
            onChange={(e) => setPreferred(e.target.value as SlotType | "")}
          >
            <option value="">No preference</option>
            <option value="regular">Regular</option>
            <option value="ev">EV</option>
            <option value="accessible">Accessible</option>
          </select>
          <div className="helper">
            We'll assign the nearest available slot, honoring preference if possible.
          </div>
        </div>

        {/* Buttons */}
        <div style={{ display: "flex", gap: "0.75rem" }}>
          <button type="submit" className="btn btn-primary" disabled={!isPlateValid}>
            Check In
          </button>
          <button
            type="reset"
            className="btn"
            onClick={() => {
              setPlate("")
              setPreferred("")
              setVehicleType("car")
              setPlateError("")
            }}
          >
            Clear
          </button>
        </div>
      </form>
    </section>
  )
}
