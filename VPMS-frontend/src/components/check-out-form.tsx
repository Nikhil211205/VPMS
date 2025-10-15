"use client"

import type React from "react"
import { useId, useState } from "react"
import { useParking } from "../context/parking-context"

function formatTime(ts: number) {
  return new Date(ts).toLocaleString()
}

export default function CheckOutForm() {
  const plateId = useId()
  const slotId = useId()
  const { checkOut } = useParking()

  const [plate, setPlate] = useState("")
  const [slot, setSlot] = useState<number | "">("")
  const [plateError, setPlateError] = useState("")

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

  function onSubmit(e: React.FormEvent) {
    e.preventDefault()

    // ✅ Validate if plate is entered
    if (plate && !validatePlate(plate)) {
      setPlateError("Invalid plate format. Use AAnnAAnnnn (e.g., TN37AA1023)")
      return
    }

    const res = checkOut({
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

  const isPlateValid = plate.length === 10 && validatePlate(plate)

  return (
    <section className="card" aria-label="Check Out">
      <h2 className="text-balance">Check Out</h2>
      <form className="form" onSubmit={onSubmit}>
        <div className="helper">
          Provide either the vehicle plate or the slot number.  
          If both are provided, the <strong>plate number</strong> will be used.
        </div>

        {/* ✅ Vehicle Plate Input with Validation */}
        <div className="field">
          <label htmlFor={plateId}>Vehicle Plate</label>
          <input
            id={plateId}
            placeholder="e.g., TN37AA1023"
            value={plate}
            onChange={handlePlateChange}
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

        {/* Slot Number Input */}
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

        {/* Buttons */}
        <div style={{ display: "flex", gap: "0.75rem" }}>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={!plate && !slot ? true : plate ? !isPlateValid : false}
          >
            Check Out
          </button>
          <button
            type="reset"
            className="btn"
            onClick={() => {
              setPlate("")
              setSlot("")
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
