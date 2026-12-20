/** An error the routes turn into `{ code, message }` with `status`. */
export class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string = code,
  ) {
    super(message);
    this.name = 'HttpError';
  }
}

export const notFound = () => new HttpError(404, 'NOT_FOUND', 'Stock not found');
/** A provider call failed; the UI shows "Try again". */
export const upstreamError = () =>
  new HttpError(502, 'UPSTREAM_ERROR', 'Market data is unavailable');
