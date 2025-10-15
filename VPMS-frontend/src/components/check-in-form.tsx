"use client"

import type React from "react"
import { useId, useState } from "react"
import { useParking } from "../context/parking-context"
import type { SlotType, VehicleType } from "../types"

const API_BASE = "http://localhost:5000/api/parking"

export default function CheckInForm() {
  const plateId = useId()
  const typeId = useId()
  const prefId = useId()
  const { checkIn: contextCheckIn } = useParking()

  const [plate, setPlate] = useState("")
  const [vehicleType, setVehicleType] = useState<VehicleType>("Car")
  const [preferred, setPreferred] = useState<SlotType | "">("")
  const [plateError, setPlateError] = useState("")
  const [loading, setLoading] = useState(false)
  const [useBackend, setUseBackend] = useState(true)

  // ✅ Validate plate format: AAnnAAnnnn (e.g., TN37AA1023)
  function validatePlate(value: string): boolean {
    const pattern = /^[A-Z]{2}\d{2}[A-Z]{2}\d{4}$/
    return pattern.test(value)
  }

  function handlePlateChange(e: React.ChangeEvent<HTMLInputElement>) {
    const value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "")
    const limited = value.slice(0, 10)
    setPlate(limited)

    if (limited.length === 10 && !validatePlate(limited)) {
      setPlateError("Invalid format. Use AAnnAAnnnn (e.g., TN37AA1023)")
    } else if (limited.length > 0 && limited.length < 10) {
      setPlateError("Plate must be exactly 10 characters")
    } else {
      setPlateError("")
    }
  }

  async function handleBackendCheckIn(slotNumber: number) {
    try {
      setLoading(true)
      const token = localStorage.getItem("token")

      const res = await fetch(`${API_BASE}/checkin`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          plateNumber: plate,
          type: vehicleType,
          slotNumber: slotNumber
        })
      })

      const data = await res.json()
      setLoading(false)

      if (res.ok) {
        alert(`✅ Vehicle ${plate} checked in to slot #${slotNumber} (Backend)\n\nVehicle saved to database!`)
        setPlate("")
        setPreferred("")
        setVehicleType("Car")
        setPlateError("")
        
        window.dispatchEvent(new CustomEvent('refreshSlots'))
        return true
      } else {
        alert(`❌ ${data.message || "Check-in failed"}`)
        return false
      }
    } catch (error) {
      console.error(error)
      setLoading(false)
      alert("❌ Server error during check-in. Please try again.")
      return false
    }
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()

    if (!validatePlate(plate)) {
      setPlateError("Invalid plate format. Use format like TN37AA1023")
      return
    }

    if (useBackend) {
      const res = contextCheckIn({ plate, vehicleType, preferred: preferred || undefined })
      
      if (!res.ok) {
        alert(res.error)
        return
      }

      const slotNumber = res.slot.id
      const success = await handleBackendCheckIn(slotNumber)
      
      if (!success) {
        alert("⚠️ Slot was reserved locally but failed to save to database")
      }
    } else {
      const res = contextCheckIn({ plate, vehicleType, preferred: preferred || undefined })
      
      if (!res.ok) {
        alert(res.error)
        return
      }

      alert(`✅ Vehicle ${plate} checked in to slot #${res.slot.id} (Local Only)`)
      setPlate("")
      setPreferred("")
      setVehicleType("Car")
      setPlateError("")
    }
  }

  const isPlateValid = plate.length === 10 && validatePlate(plate)

  return (
    <section id="check-in" className="card" aria-label="Check In">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
        <h2 style={{ margin: 0 }}>Check In</h2>
        
        <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.9rem", cursor: "pointer" }}>
          <input
            type="checkbox"
            checked={useBackend}
            onChange={(e) => setUseBackend(e.target.checked)}
            style={{ cursor: "pointer" }}
          />
          <span>Save to Database</span>
          {useBackend && <span style={{ fontSize: "1.2rem" }}>💾</span>}
        </label>
      </div>

      <form className="form" onSubmit={onSubmit}>
        
        <div className="field">
          <label htmlFor={plateId}>Vehicle Plate</label>
          <input
            id={plateId}
            placeholder="e.g., TN37AA1023"
            value={plate}
            onChange={handlePlateChange}
            required
            maxLength={10}
            disabled={loading}
            aria-describedby={`${plateId}-hint ${plateError ? `${plateId}-error` : ''}`}
            aria-invalid={plateError ? "true" : "false"}
            style={{
              borderColor: plateError ? '#dc2626' : plate && isPlateValid ? '#16a34a' : undefined,
              opacity: loading ? 0.6 : 1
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

        <div className="field">
          <label htmlFor={typeId}>Vehicle Type</label>
          <select
            id={typeId}
            value={vehicleType}
            onChange={(e) => setVehicleType(e.target.value as VehicleType)}
            disabled={loading}
            style={{ opacity: loading ? 0.6 : 1 }}
          >
            <option value="Car">Car</option>
            <option value="Bike">Bike</option>
            <option value="Truck">Truck</option>
          </select>
        </div>

        <div className="field">
          <label htmlFor={prefId}>Preferred Slot Type (optional)</label>
          <select
            id={prefId}
            value={preferred}
            onChange={(e) => setPreferred(e.target.value as SlotType | "")}
            disabled={loading}
            style={{ opacity: loading ? 0.6 : 1 }}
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

        {useBackend && (
          <div style={{ 
            padding: "0.75rem", 
            background: "#dbeafe", 
            borderRadius: "8px",
            fontSize: "0.9rem",
            marginBottom: "0.5rem"
          }}>
            💾 <strong>Database mode:</strong> Vehicle will be saved to MongoDB
          </div>
        )}

        <div style={{ display: "flex", gap: "0.75rem" }}>
          <button 
            type="submit" 
            className="btn btn-primary" 
            disabled={!isPlateValid || loading}
            style={{
              opacity: (!isPlateValid || loading) ? 0.6 : 1,
              cursor: (!isPlateValid || loading) ? "not-allowed" : "pointer"
            }}
          >
            {loading ? "Checking in..." : "Check In"}
          </button>
          <button
            type="reset"
            className="btn"
            disabled={loading}
            onClick={() => {
              setPlate("")
              setPreferred("")
              setVehicleType("Car")
              setPlateError("")
            }}
            style={{
              opacity: loading ? 0.6 : 1,
              cursor: loading ? "not-allowed" : "pointer"
            }}
          >
            Clear
          </button>
        </div>
      </form>
    </section>
  )
}