import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { buildSeed } from './seed'

const STORAGE_KEY = 'jeyad_db_v1'
const DbCtx = createContext(null)

function loadInitial() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    // fall through to reseed on any parse error
  }
  const seeded = buildSeed()
  localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded))
  return seeded
}

export function DbProvider({ children }) {
  const [db, setDb] = useState(loadInitial)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db))
  }, [db])

  const mutate = useCallback((updater) => {
    setDb((prev) => {
      const next = structuredClone(prev)
      updater(next)
      return next
    })
  }, [])

  const resetDemoData = useCallback(() => {
    const fresh = buildSeed()
    setDb(fresh)
  }, [])

  return <DbCtx.Provider value={{ db, mutate, resetDemoData }}>{children}</DbCtx.Provider>
}

export function useDb() {
  const ctx = useContext(DbCtx)
  if (!ctx) throw new Error('useDb must be used within DbProvider')
  return ctx
}
