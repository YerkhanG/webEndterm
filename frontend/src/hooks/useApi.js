import { useEffect, useState } from "react";

// Calls fetcher() when the component loads and every time deps change.
// Returns { data, error, loading }. Old data stays on screen while reloading.
export default function useApi(fetcher, deps) {
  const [state, setState] = useState({ data: null, error: null, loading: true });

  useEffect(() => {
    let ignore = false; // if deps changed again, ignore the old answer
    setState((previous) => ({ ...previous, loading: true }));
    fetcher()
      .then((data) => {
        if (!ignore) setState({ data, error: null, loading: false });
      })
      .catch((error) => {
        if (!ignore) setState({ data: null, error, loading: false });
      });
    return () => {
      ignore = true;
    };
  }, deps);

  return state;
}
