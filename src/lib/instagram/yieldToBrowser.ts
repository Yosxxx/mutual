/** Await this between chunks of heavy work, so the browser can show the latest progress. */
export const yieldToBrowser = () => new Promise<void>((resolve) => setTimeout(resolve, 0))
