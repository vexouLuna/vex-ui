/** A CSS length: a bare number is pixels. */
export const cssLength = (v: number | string | undefined) => (typeof v === 'number' ? `${v}px` : v)
