import { useState, useEffect } from "react"
import { ParkingProvider } from "./context/parking-context"
import AppHeader from "./components/app-header"
import SummaryCards from "./components/summary-cards"
import CheckInForm from "./components/check-in-form"
import CheckOutForm from "./components/check-out-form"
import VehicleSearch from "./components/vehicle-search"
import SlotGrid from "./components/slot-grid"
import AuthForm from "./components/AuthForm"

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  useEffect(() => {
    const loggedIn = localStorage.getItem("isLoggedIn") === "true"
    setIsLoggedIn(loggedIn)
  }, [])

  function handleLogin() {
    setIsLoggedIn(true)
    localStorage.setItem("isLoggedIn", "true")
  }

  if (!isLoggedIn) {
    return <AuthForm onLogin={handleLogin} />
  }

  return (
    <ParkingProvider>
      <div className="min-h-screen bg-gray-50 px-8 py-6">
        {/* Header */}
        <AppHeader />

        {/* Summary Cards */}
        <div className="mt-6">
          <SummaryCards />
        </div>

        {/* Main Section */}
        <main className="mt-8 space-y-6">
          {/* Row 1: Forms side by side */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <CheckInForm />
            <CheckOutForm />
            <VehicleSearch />
          </div>

          {/* Row 2: Slot Grid full width */}
          <div>
            <SlotGrid />
          </div>
        </main>

        {/* Footer */}
        <footer className="text-center text-gray-500 text-sm mt-8">
          Demo prototype. Data persists locally in your browser’s storage. Reset anytime from the header.
        </footer>
      </div>
    </ParkingProvider>
  )
}
