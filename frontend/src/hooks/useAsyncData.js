import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Load an API payload with explicit loading, error and refresh states.
 *
 * Once a payload has loaded, subsequent refreshes keep the previous data on
 * screen (status stays `success`) instead of falling back to `loading`. This
 * prevents the page-level skeleton from flashing every time the data is
 * reloaded or polled. Concurrent loads for the same dependencies are also
 * de-duplicated, so React StrictMode's double-invoked effects only fetch once.
 *
 * @param {() => Promise<unknown>} loader
 * @param {unknown[]} deps
 * @param {{enabled?: boolean}} [options]
 */
export function useAsyncData(loader, deps = [], options = {}) {
  const { enabled = true } = options
  const [state, setState] = useState({ status: 'loading', data: null, error: '' })

  const loaderRef = useRef(loader)
  const runId = useRef(0)
  const inflightKey = useRef(null)
  const depsKey = JSON.stringify(deps)

  useEffect(() => {
    loaderRef.current = loader
  }, [loader])

  const refresh = useCallback(async () => {
    if (!enabled) {
      runId.current += 1
      inflightKey.current = null
      setState({ status: 'idle', data: null, error: '' })
      return
    }

    // Skip a duplicate request for the same inputs while one is in flight.
    if (inflightKey.current === depsKey) return
    inflightKey.current = depsKey
    const id = ++runId.current

    setState((current) =>
      current.data === null
        ? { status: 'loading', data: null, error: '' }
        : { ...current, error: '' },
    )

    try {
      const data = await loaderRef.current()
      if (id !== runId.current) return // Superseded by a newer request.
      inflightKey.current = null
      setState({ status: 'success', data, error: '' })
    } catch (error) {
      if (id !== runId.current) return
      inflightKey.current = null
      setState((current) => ({ status: 'error', data: current.data, error: error.message }))
    }
  }, [enabled, depsKey])

  useEffect(() => {
    refresh()
  }, [refresh])

  return { ...state, refresh }
}
