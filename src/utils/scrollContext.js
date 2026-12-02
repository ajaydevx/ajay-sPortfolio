import { createContext, useContext } from 'react';

// Holds the Lenis ref so any section can drive smooth programmatic scroll.
export const LenisContext = createContext(null);
export const useLenis = () => useContext(LenisContext);