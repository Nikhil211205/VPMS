"use client";

import React, { createContext, useContext } from "react";
import type { SlotType, VehicleType } from "../types";

interface ParkingContextType {
  checkIn: (data: { plate: string; vehicleType: VehicleType; preferred?: SlotType }) => Promise<{ ok: boolean; slot?: any; error?: string }>;
}

const ParkingContext = createContext<ParkingContextType | undefined>(undefined);

export const useParking = () => {
  const context = useContext(ParkingContext);
  if (!context) throw new Error("useParking must be used within ParkingProvider");
  return context;
};

export const ParkingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {

  const checkIn = async (data: { plate: string; vehicleType: VehicleType; preferred?: SlotType }) => {
    try {
      const res = await fetch("http://localhost:5000/api/parking/checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plateNumber: data.plate,
          type: data.vehicleType,
          slotNumber: undefined // backend can assign nearest slot if preferred is empty
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        return { ok: false, error: err.message || "Check-in failed" };
      }

      const vehicle = await res.json();
      return { ok: true, slot: vehicle };
    } catch (error: any) {
      return { ok: false, error: error.message };
    }
  };

  return (
    <ParkingContext.Provider value={{ checkIn }}>
      {children}
    </ParkingContext.Provider>
  );
};
