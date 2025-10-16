// context/AppointmentsContext.tsx
import React, { createContext, useState, useContext, ReactNode } from "react";

type Appointment = {
  patient: string;
  doctor: string;
  date: string;
};

type AppointmentsContextType = {
  appointments: Appointment[];
  addAppointment: (appt: Appointment) => void;
};

const AppointmentsContext = createContext<AppointmentsContextType | undefined>(undefined);

export const AppointmentsProvider = ({ children }: { children: ReactNode }) => {
  const [appointments, setAppointments] = useState<Appointment[]>([
    { patient: "Alice", doctor: "Dr. Smith", date: "2025-10-01" },
    { patient: "Bob", doctor: "Dr. John", date: "2025-10-05" },
  ]);

  const addAppointment = (appt: Appointment) => {
    setAppointments((prev) => [...prev, appt]);
  };

  return (
    <AppointmentsContext.Provider value={{ appointments, addAppointment }}>
      {children}
    </AppointmentsContext.Provider>
  );
};

export const useAppointments = () => {
  const context = useContext(AppointmentsContext);
  if (!context) throw new Error("useAppointments must be used within AppointmentsProvider");
  return context;
};
