import React, { createContext, useContext, useState } from 'react';

type LocationData = {
  latitude: number;
  longitude: number;
  address?: string;
};

type LocationContextType = {
  location: LocationData | null;
  setLocation: (loc: LocationData) => void;
  clearLocation: () => void;
};

const LocationContext = createContext<LocationContextType | undefined>(undefined);

export const LocationProvider = ({ children }: { children: React.ReactNode }) => {
  const [location, setLocation] = useState<LocationData | null>(null);

  const clearLocation = () => setLocation(null);

  return (
    <LocationContext.Provider value={{ location, setLocation, clearLocation }}>{children}</LocationContext.Provider>
  );
};

export const useLocation = () => {
  const context = useContext(LocationContext);
  if (!context) throw new Error('useLocation must be used within a LocationProvider');
  return context;
};
