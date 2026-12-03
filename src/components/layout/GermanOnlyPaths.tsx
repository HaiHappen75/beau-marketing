'use client'

import { createContext, useContext, type ReactNode } from 'react'

// Locale-less paths of CMS pages that exist in German only (region pages marked
// "Nur auf Deutsch"). Loaded once by the layout from the database, so a new
// region needs no code — and the language switcher is right in the server HTML
// already, not only after hydration.

const GermanOnlyPathsContext = createContext<readonly string[]>([])

export function GermanOnlyPathsProvider({ paths, children }: { paths: readonly string[]; children: ReactNode }) {
  return <GermanOnlyPathsContext.Provider value={paths}>{children}</GermanOnlyPathsContext.Provider>
}

export const useGermanOnlyPaths = () => useContext(GermanOnlyPathsContext)
