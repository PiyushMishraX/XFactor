import { useCallback, useEffect, useRef, useState } from 'react'

import { getHealth } from '../services/api'

/**
 * Reports backend connectivity for the app shell.
 *
 * A successful probe is never cleared while a newer one is in flight, so the
 * connectivity chip keeps its last known state instead of flickering back to
 * "Checking backend…" on every re-check.
 *
 * @returns {{status: 'loading'|'success'|'error', data: object|null,
 *            error: string|null, refresh: () => void}}
 */
export function useHealthCheck() {
  const [state, setState] = useState({ status: 'loading', data: null, error: null })
  const inflight = useRef(false)

  const refresh = useCallback(async () => {
    if (inflight.current) return
    inflight.current = true

    setState((current) =>
      current.data === null
        ? { status: 'loading', data: null, error: null }
        : { ...current, error: null },
    )

    try {
      const data = await getHealth()
      setState({ status: 'success', data, error: null })
    } catch (error) {
      setState((current) => ({ status: 'error', data: current.data, error: error.message }))
    } finally {
      inflight.current = false
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  return { ...state, refresh }
}
