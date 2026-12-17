# React music search: why “Dil” can replace “Dil Se”

17 December 2026 · MERN journal · React music search example

<img src="./react-search-2026-12-17.jpg" width="520" alt="React search race condition and three steps to cancel obsolete requests" />

## Two correct responses, one wrong screen

A listener types “Dil”, pauses, then types “Dil Se”. The second request finishes first. A moment later, the older “Dil” response replaces the correct songs.

Debouncing can reduce the number of searches. Two requests can still overlap if the listener pauses long enough.

| Example time | What happens | Visible results without cleanup |
| --- | --- | --- |
| 0 ms | Search for Dil | Waiting |
| 200 ms | Search for Dil Se | Waiting |
| 300 ms | Dil Se responds | Dil Se |
| 900 ms | Dil responds | Dil, even though the input still says Dil Se |

## Give each search its own lifetime

This example assumes an Express endpoint that returns a JSON array of tracks. Each effect owns its request. React runs its cleanup before starting the next effect for a changed query.

```jsx
import { useEffect, useState } from 'react'

export function useTracks(query) {
  const [tracks, setTracks] = useState([])
  const [error, setError] = useState(null)
  const term = query.trim()

  useEffect(() => {
    setTracks([])
    setError(null)
    if (!term) return

    const controller = new AbortController()
    const { signal } = controller

    async function search() {
      try {
        const params = new URLSearchParams({ q: term })
        const res = await fetch('/api/tracks?' + params, { signal })
        if (!res.ok) throw new Error('Search failed')
        const songs = await res.json()
        if (!signal.aborted) setTracks(songs)
      } catch (err) {
        if (!signal.aborted) setError(err.message)
      }
    }

    search()
    return () => controller.abort()
  }, [term])

  return { tracks, error }
}
```

## Try the race deliberately

In a development mock, delay “Dil” by 900 ms and “Dil Se” by 100 ms. Start the second search 200 ms after the first. The list should stay on “Dil Se” after both delays expire. Then clear the input during a request. The list should stay empty without an error.

**Takeaway** — Guard both the results and the error message. A cancelled request should never tell the listener their current search failed.

## What to inspect in DevTools

Filter the Network panel by `/api/tracks`. Compare the query string and completion time for each request. If the latest response already contains irrelevant tracks, investigate the API filters and ranking. Cancellation only addresses responses arriving out of order.

| Scenario | Expected UI |
| --- | --- |
| Previous request is cancelled | No error banner |
| Current request returns HTTP 500 | Show a search error |
| Current request returns an empty array | Show an empty state after loading finishes |

If you add a loading spinner, guard its state updates with the same signal. An old request’s `finally` block can otherwise hide the spinner while the latest search is still pending.
