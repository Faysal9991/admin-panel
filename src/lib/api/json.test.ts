import { describe, expect, it } from 'vitest'
import { parseSafeJson, stringifySafeJson } from './json'

describe('numeric safety before JSON parsing', () => {
  it('preserves safe signed integer boundaries, zero and nested collections', () => {
    expect(
      parseSafeJson(
        '{"a":9007199254740991,"b":[-9007199254740991,0,42],"c":null}'
      )
    ).toEqual({
      a: Number.MAX_SAFE_INTEGER,
      b: [Number.MIN_SAFE_INTEGER, 0, 42],
      c: null,
    })
  })

  it.each([
    '9007199254740992',
    '9007199254740993',
    '-9007199254740992',
    '9223372036854775807',
    '-9223372036854775808',
  ])('rejects unsafe integer %s before rounding', (number) => {
    expect(() =>
      parseSafeJson(`{"nested":[{"amount":${number}}]}`)
    ).toThrowError(expect.objectContaining({ kind: 'numeric' }))
  })

  it.each([
    '1e20',
    '9007199254740993e0',
    '1e0',
    '1.5',
    '9007199254740991.1',
    '1e-9',
  ])('fails closed for unsupported numeric notation %s', (number) => {
    expect(() => parseSafeJson(`[${number}]`)).toThrowError(
      expect.objectContaining({ kind: 'numeric' })
    )
  })

  it('does not mistake numbers inside escaped strings for JSON numbers', () => {
    const value = {
      text: 'amount "9223372036854775807" \\ \\" 1e99',
      id: '9007199254740993',
      list: [7],
    }
    expect(parseSafeJson(JSON.stringify(value))).toEqual(value)
  })

  it.each(['{"a":01}', '{"a":}', '{', 'undefined', '[1,]', '{"a":--1}'])(
    'rejects malformed JSON %s',
    (json) => expect(() => parseSafeJson(json)).toThrow()
  )

  it('rejects unsafe nested outbound values and never stringifies bigint as money', () => {
    for (const value of [
      Number.MAX_SAFE_INTEGER + 1,
      Infinity,
      NaN,
      1.5,
      -0,
      9223372036854775807n,
    ]) {
      expect(() =>
        stringifySafeJson({ nested: [{ amount: value }] })
      ).toThrowError(expect.objectContaining({ kind: 'numeric' }))
    }
    expect(
      stringifySafeJson({ n: Number.MAX_SAFE_INTEGER, text: 'unchanged' })
    ).toBe('{"n":9007199254740991,"text":"unchanged"}')
  })
})
