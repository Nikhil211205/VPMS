"use client"

import { useMemo, useState } from "react"
import { useParking } from "../context/parking-context"
import type { Slot } from "../types"

export default function SlotGrid() {
  const { state, reserveSlot, cancelReservation, checkOut } = useParking()
  const [filter, setFilter] = useState<"all" | "available" | "occupied" | "reserved">("all")

  const slots = useMemo(() => {
    return state.slots.filter((s) => (filter === "all" ? true : s.status === filter))
  }, [state.slots, filter])

  function handleQuickCheckout(slot: Slot) {
    if (slot.status !== "occupied") return
    const res = checkOut({ slotId: slot.id })
    if (!res.ok) alert(res.error)
  }

  return (
    <section
      className="card"
      aria-label="Parking Slots"
      style={{
        padding: "2rem",
        borderRadius: "1rem",
        background: "#ffffff",
        boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
      }}
    >
      {/* Header Section */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "1.5rem",
        }}
      >
        <h2 style={{ fontSize: "1.5rem", margin: 0, color: "#222" }}>Parking Slots</h2>

        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <label htmlFor="slot-filter" style={{ fontWeight: 500 }}>
            Filter:
          </label>
          <select
            id="slot-filter"
            value={filter}
            onChange={(e) => setFilter(e.target.value as any)}
            style={{
              padding: "0.5rem 1rem",
              borderRadius: "8px",
              border: "1px solid #ccc",
              outline: "none",
              fontSize: "1rem",
            }}
          >
            <option value="all">All</option>
            <option value="available">Available</option>
            <option value="occupied">Occupied</option>
            <option value="reserved">Reserved</option>
          </select>
        </div>
      </div>

      {/* Grid Section */}
      <div
        className="slot-grid"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
          gap: "1rem",
        }}
      >
        {slots.map((slot) => (
          <article
            key={slot.id}
            className="slot"
            aria-label={`Slot ${slot.id}`}
            style={{
              background: "#f9fafb",
              padding: "1rem",
              borderRadius: "10px",
              boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
              textAlign: "center",
            }}
          >
            <div className="slot-id" style={{ fontWeight: "bold", fontSize: "1.1rem" }}>
              #{slot.id}
            </div>

            <div
              className={`badge ${slot.status}`}
              aria-live="polite"
              style={{
                background:
                  slot.status === "available"
                    ? "#d1fae5"
                    : slot.status === "reserved"
                    ? "#fef3c7"
                    : "#fee2e2",
                color:
                  slot.status === "available"
                    ? "#065f46"
                    : slot.status === "reserved"
                    ? "#92400e"
                    : "#991b1b",
                padding: "0.3rem 0.7rem",
                borderRadius: "12px",
                fontWeight: 600,
                display: "inline-block",
                margin: "0.5rem 0",
              }}
            >
              {slot.status}
            </div>

            <div style={{ fontSize: "0.9rem", marginBottom: "0.5rem" }}>
              Type: <strong>{slot.type}</strong>
            </div>

            {slot.vehiclePlate && (
              <div
                className="slot-plate"
                style={{
                  fontSize: "0.9rem",
                  color: "#555",
                  marginBottom: "0.75rem",
                  background: "#e5e7eb",
                  padding: "0.3rem",
                  borderRadius: "6px",
                }}
              >
                {slot.vehiclePlate}
              </div>
            )}

            <div
              style={{
                display: "flex",
                justifyContent: "center",
                gap: "0.5rem",
                flexWrap: "wrap",
              }}
            >
              {slot.status === "available" && (
                <button
                  className="btn"
                  onClick={() => reserveSlot(slot.id)}
                  aria-label={`Reserve slot ${slot.id}`}
                  style={{
                    background: "#10b981",
                    color: "white",
                    border: "none",
                    borderRadius: "6px",
                    padding: "0.4rem 0.8rem",
                    cursor: "pointer",
                  }}
                >
                  Reserve
                </button>
              )}
              {slot.status === "reserved" && (
                <button
                  className="btn"
                  onClick={() => cancelReservation(slot.id)}
                  aria-label={`Cancel reservation for slot ${slot.id}`}
                  style={{
                    background: "#f59e0b",
                    color: "white",
                    border: "none",
                    borderRadius: "6px",
                    padding: "0.4rem 0.8rem",
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
              )}
              {slot.status === "occupied" && (
                <button
                  className="btn btn-primary"
                  onClick={() => handleQuickCheckout(slot)}
                  aria-label={`Check out slot ${slot.id}`}
                  style={{
                    background: "#3b82f6",
                    color: "white",
                    border: "none",
                    borderRadius: "6px",
                    padding: "0.4rem 0.8rem",
                    cursor: "pointer",
                  }}
                >
                  Check Out
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
