"use client"

import type React from "react"
import { useId, useState } from "react"
import { useParking } from "../context/parking-context"

const API_BASE = "http://localhost:5000/api/parking"

function formatTime(ts: number | string) {
  return new Date(ts).toLocaleString()
}

export default function CheckOutForm() {
  const plateId = useId()
  const slotId = useId()
  const { checkOut: contextCheckOut } = useParking()

  const [plate, setPlate] = useState("")
  const [slot, setSlot] = useState<number | "">("")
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

  async function handleBackendCheckOut(plateNumber: string) {
    try {
      setLoading(true)
      const token = localStorage.getItem("token")

      const res = await fetch(`${API_BASE}/checkout`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ plateNumber })
      })

      const data = await res.json()
      setLoading(false)

      if (res.ok) {
        const vehicle = data.vehicle
        const duration = ((new Date(vehicle.checkOutTime).getTime() - new Date(vehicle.checkInTime).getTime()) / (1000 * 60 * 60)).toFixed(2)
        
        alert(
          `✅ Vehicle ${vehicle.plateNumber} checked out successfully!\n\n` +
          `Slot: #${vehicle.slotNumber}\n` +
          `Type: ${vehicle.type}\n` +
          `Check-in: ${formatTime(vehicle.checkInTime)}\n` +
          `Check-out: ${formatTime(vehicle.checkOutTime)}\n` +
          `Duration: ${duration} hours\n` +
          `Fee: ₹${vehicle.fee}\n\n` +
          `Updated in database!`
        )
        
        setPlate("")
        setSlot("")
        setPlateError("")
        
        window.dispatchEvent(new CustomEvent('refreshSlots'))
        return true
      } else {
        alert(`❌ ${data.message || "Check-out failed"}`)
        return false
      }
    } catch (error) {
      console.error(error)
      setLoading(false)
      alert("❌ Server error during check-out. Please try again.")
      return false
    }
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()

    // ✅ Validate if plate is entered
    if (plate && !validatePlate(plate)) {
      setPlateError("Invalid plate format. Use AAnnAAnnnn (e.g., TN37AA1023)")
      return
    }

    if (useBackend) {
      // Backend flow
      if (!plate) {
        alert("❌ Please enter a vehicle plate number for database checkout")
        return
      }

      await handleBackendCheckOut(plate)
    } else {
      // Frontend-only flow (original behavior)
      const res = contextCheckOut({
        plate: plate ? plate : undefined,
        slotId: slot ? Number(slot) : undefined,
      })

      if (!res.ok) {
        alert(res.error)
        return
      }

      const { txn } = res
      alert(
        [
          `✅ Checked out ${txn.plate} from slot #${txn.slotId}`,
          `From: ${formatTime(txn.checkInAt)}`,
          `To:   ${formatTime(txn.checkOutAt)}`,
          `Amount: ${new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(txn.amount)}`,
        ].join("\n"),
      )

      setPlate("")
      setSlot("")
      setPlateError("")
    }
  }

  const isPlateValid = plate.length === 10 && validatePlate(plate)

  return (
    <section className="card" aria-label="Check Out">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
        <h2 style={{ margin: 0 }} className="text-balance">Check Out</h2>
        
        {/* Backend Toggle */}
        <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.9rem", cursor: "pointer" }}>
          <input
            type="checkbox"
            checked={useBackend}
            onChange={(e) => setUseBackend(e.target.checked)}
            style={{ cursor: "pointer" }}
          />
          <span>Use Database</span>
          {useBackend && <span style={{ fontSize: "1.2rem" }}>💾</span>}
        </label>
      </div>

      <form className="form" onSubmit={onSubmit}>
        {!useBackend && (
          <div className="helper">
            Provide either the vehicle plate or the slot number.  
            If both are provided, the <strong>plate number</strong> will be used.
          </div>
        )}

        {useBackend && (
          <div style={{ 
            padding: "0.75rem", 
            background: "#fef3c7", 
            borderRadius: "8px",
            fontSize: "0.9rem",
            marginBottom: "0.75rem"
          }}>
            💾 <strong>Database mode:</strong> Vehicle will be checked out from MongoDB
          </div>
        )}

        {/* ✅ Vehicle Plate Input with Validation */}
        <div className="field">
          <label htmlFor={plateId}>Vehicle Plate {useBackend && <span style={{ color: '#dc2626' }}>*</span>}</label>
          <input
            id={plateId}
            placeholder="e.g., TN37AA1023"
            value={plate}
            onChange={handlePlateChange}
            maxLength={10}
            required={useBackend}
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

        {/* Slot Number Input - Only show in frontend mode */}
        {!useBackend && (
          <div className="field">
            <label htmlFor={slotId}>Slot #</label>
            <input
              id={slotId}
              type="number"
              min={1}
              placeholder="e.g., 12"
              value={slot}
              onChange={(e) => setSlot(e.target.value ? Number(e.target.value) : "")}
            />
          </div>
        )}

        {/* Buttons */}
        <div style={{ display: "flex", gap: "0.75rem" }}>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={
              loading || 
              (useBackend ? !isPlateValid : (!plate && !slot ? true : plate ? !isPlateValid : false))
            }
            style={{
              opacity: loading ? 0.6 : 1,
              cursor: loading ? "not-allowed" : "pointer"
            }}
          >
            {loading ? "Checking out..." : "Check Out"}
          </button>
          <button
            type="reset"
            className="btn"
            disabled={loading}
            onClick={() => {
              setPlate("")
              setSlot("")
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