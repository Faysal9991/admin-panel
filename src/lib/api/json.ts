import { ApiError, protocolError } from './error'

function numericError() {
  return new ApiError(
    'numeric',
    'CLIENT_UNSUPPORTED_NUMBER',
    'An exact numeric value cannot be represented safely.'
  )
}

// Inspect numeric lexemes BEFORE JSON.parse can round them. Quoted text is
// skipped, including escaped quotes/backslashes. This deliberately supports
// only plain safe integer tokens until a lossless parser is separately approved.
export function parseSafeJson(text: string): unknown {
  let quoted = false
  for (let i = 0; i < text.length; i++) {
    const char = text[i]
    if (quoted) {
      if (char === '\\') i++
      else if (char === '"') quoted = false
      continue
    }
    if (char === '"') {
      quoted = true
      continue
    }
    if (char === '-' || /[0-9]/.test(char)) {
      const start = i
      while (i + 1 < text.length && /[0-9eE.+-]/.test(text[i + 1])) i++
      const token = text.slice(start, i + 1)
      if (!/^-?(0|[1-9][0-9]*)$/.test(token)) {
        // JSON.parse below owns malformed syntax; valid fractional/exponent
        // numbers are unsupported rather than being approximated.
        if (/^-?(0|[1-9][0-9]*)(\.[0-9]+)?([eE][+-]?[0-9]+)?$/.test(token))
          throw numericError()
        throw protocolError()
      }
      if (
        token.replace('-', '').length > 16 ||
        !Number.isSafeInteger(Number(token))
      )
        throw numericError()
    }
  }
  try {
    return JSON.parse(text) as unknown
  } catch {
    throw protocolError()
  }
}

export function stringifySafeJson(value: unknown): string {
  try {
    const json = JSON.stringify(value, (_key, item: unknown) => {
      if (
        typeof item === 'bigint' ||
        (typeof item === 'number' &&
          (!Number.isSafeInteger(item) || Object.is(item, -0)))
      )
        throw numericError()
      return item
    })
    if (json === undefined) throw protocolError()
    return json
  } catch (error) {
    if (error instanceof ApiError) throw error
    throw new ApiError(
      'validation',
      'CLIENT_INVALID_BODY',
      'The request body is not valid JSON.'
    )
  }
}
