import { useParking } from "../context/parking-context"

function Currency({ amount }: { amount: number }) {
  return <>{new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(amount)}</>
}

export default function SummaryCards() {
  const { occupiedCount, availableCount, reservedCount, revenueTotal, state } = useParking()
  return (
    <section className="cards" aria-label="Summary">
      <div className="card metric">
        <span className="label">Occupied</span>
        <span className="value">{occupiedCount}</span>
        <span className="helper">of {state.slots.length}</span>
      </div>
      <div className="card metric">
        <span className="label">Available</span>
        <span className="value">{availableCount}</span>
        <span className="helper">ready to park</span>
      </div>
      <div className="card metric">
        <span className="label">Reserved</span>
        <span className="value">{reservedCount}</span>
        <span className="helper">held temporarily</span>
      </div>
      <div className="card metric">
        <span className="label">Revenue (demo)</span>
        <span className="value">
          <Currency amount={revenueTotal} />
        </span>
        <span className="helper">since reset</span>
      </div>
    </section>
  )
}
