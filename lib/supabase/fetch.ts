/** A fetch that gives up, so a slow database shows an error instead of freezing the site. */
export const fetchWithTimeout =
  (ms = 8_000): typeof fetch =>
  async (input, init) => {
    const timeout = AbortSignal.timeout(ms);
    try {
      return await fetch(input, { ...init, signal: init?.signal ? AbortSignal.any([init.signal, timeout]) : timeout });
    } catch (error) {
      // Supabase retries short glitches but not aborts. Retrying a timeout would only add to the wait.
      if (timeout.aborted) throw new DOMException(`No answer within ${ms} ms`, "AbortError");
      throw error;
    }
  };
