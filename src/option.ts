import type { Result } from "./result";

import { Err, Ok } from "./result";

 export interface Some<TData> {
  _type: 'Some';
  data: TData;
  fmap: <TResult>(callback: (data: TData) => TResult) => Option<TResult>;
  toResult: () => Result<TData, never>;
};

export interface None {
  _type: 'None';
  fmap: <TResult>(callback: (data: never) => TResult) => None;
  toResult: () => Result<never, { reason: 'no_data' }>;
}

export type Option<TData> = Some<TData> | None;

export function Some<TData>(data: TData): Some<TData> {
  return {
    _type: 'Some' as const,
    data,
    fmap: (callback) => Option(callback(data)),
    toResult: () => Ok(data),
  }
}

export function None(): None {
  return {
    _type: 'None' as const,
    fmap: () => None(),
    toResult: () => Err({ reason: 'no_data' as const }),
  }
}

export function isSome<TData>(maybe: Option<TData>): maybe is Some<TData> {
  return maybe._type == 'Some';
}

export function isNone<TData>(maybe: Option<TData>): maybe is None {
  return maybe._type == 'None';
}

/**
 * Option(); // None
 */
export function Option(): None;
/**
 * Option(null); // None
 * Option(undefined); // None
 */
export function Option(data: null | undefined): None;
/**
 * Option(null); // None
 * Option(undefined); // None
 * Option(NaN); // Some<number>
 * Option(''); // Some<string>
 * Option(0); // Some<number>
 * Option(false); // Some<boolean>
 * Option({}); // Some<object>
 * Option('0'); // Some<string>
 */
export function Option<TData>(data: TData): TData extends null | undefined ? None : Some<TData>;
export function Option<TData>(data?: TData | null): Option<TData> {
  if (data === null || data === undefined) {
    return None();
  } else {
    return Some(data);
  }
}

Option.match = function<TData, TResult>(
  maybe: Option<TData>,
  {
    Some: someCallback,
    None: noneCallback
  }: {
    Some: (data: TData) => TResult,
    None: () => TResult
  }
) {
  if (maybe._type == 'Some') {
    return someCallback(maybe.data);
  } else {
    return noneCallback();
  }
}