"use client"

import { useId, useMemo, useState } from "react"
import { useParking } from "../context/parking-context"

function Currency({ amount }: { amount?: number }) {
  if (amount == null) return <>—</>
  return <>{new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(amount)}</>
}

export default function VehicleSearch() {
  const inputId = useId()
  const { state } = useParking()
  const [q, setQ] = useState("")
  const [plateError, setPlateError] = useState("")

  // ✅ Validate plate format: AAnnAAnnnn (e.g., TN37AA1023)
  function validatePlate(value: string): boolean {
    const pattern = /^[A-Z]{2}\d{2}[A-Z]{2}\d{4}$/
    return pattern.test(value)
  }

  function handlePlateChange(e: React.ChangeEvent<HTMLInputElement>) {
    const value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "")
    const limited = value.slice(0, 10)
    setQ(limited)

    if (limited.length === 10 && !validatePlate(limited)) {
      setPlateError("Invalid format. Use AAnnAAnnnn (e.g., TN37AA1023)")
    } else if (limited.length > 0 && limited.length < 10) {
      setPlateError("Plate must be exactly 10 characters")
    } else {
      setPlateError("")
    }
  }

  const result = useMemo(() => {
    const plate = q.trim().toUpperCase()
    if (!plate || !validatePlate(plate)) return null
    return state.vehicles[plate] ?? null
  }, [q, state.vehicles])

  const isPlateValid = q.length === 10 && validatePlate(q)

  return (
    <section className="card" aria-label="Vehicle Search">
      <h2 className="text-balance">Vehicle Search</h2>
      <div className="field">
        <label htmlFor={inputId}>Search by Plate</label>
        <input
          id={inputId}
          placeholder="e.g., TN37AA1023"
          value={q}
          onChange={handlePlateChange}
          maxLength={10}
          aria-describedby={`${inputId}-hint ${plateError ? `${inputId}-error` : ''}`}
          aria-invalid={plateError ? "true" : "false"}
          style={{
            borderColor: plateError ? '#dc2626' : q && isPlateValid ? '#16a34a' : undefined,
          }}
        />
        <div id={`${inputId}-hint`} className="helper">
          Format: <strong>AAnnAAnnnn</strong> → 2 letters, 2 digits, 2 letters, 4 digits (e.g., TN37AA1023)
        </div>
        {plateError && (
          <div id={`${inputId}-error`} className="helper" style={{ color: '#dc2626' }}>
            {plateError}
          </div>
        )}
      </div>

      {isPlateValid && result ? (
        <div style={{ marginTop: "1rem", display: "grid", gap: "0.75rem" }}>
          <div className="helper">
            Type: <strong>{result.type}</strong> • Plate: <span className="kbd">{result.plate}</span>
          </div>
          <hr className="sep" />
          <div>
            <h3>History</h3>
            <ul style={{ margin: 0, paddingLeft: "1rem" }}>
              {result.history.map((h, i) => (
                <li key={i} style={{ marginBottom: "0.5rem" }}>
                  Slot #{h.slotId} • In: {new Date(h.checkInAt).toLocaleString()} • Out:{" "}
                  {h.checkOutAt ? new Date(h.checkOutAt).toLocaleString() : "—"} • Amount:{" "}
                  <Currency amount={h.amount} />
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : q.trim() && isPlateValid ? (
        <p className="helper" style={{ marginTop: "0.75rem" }}>
          No record found for that plate.
        </p>
      ) : null}
    </section>
  )
}
