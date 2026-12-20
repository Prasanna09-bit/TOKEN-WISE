import { isDeepStrictEqual } from 'node:util';
import { readFileSync } from 'node:fs';
const expected = JSON.parse(readFileSync(new URL('./oracle.json', import.meta.url)));

export function evaluate(task, response) {
  if (!Object.hasOwn(expected, task)) return false;
  try {
    const actual = JSON.parse(response);
    // The pilot requires a canonical compact object; this also rejects duplicate keys.
    return JSON.stringify(actual) === response.trim() && isDeepStrictEqual(actual, expected[task]);
  } catch {
    return false;
  }
}
