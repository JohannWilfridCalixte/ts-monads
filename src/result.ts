type MatchCallback<TData, TReason> = {
  Ok: (data: TData) => void | Promise<void>,
  Err: (err: TReason) => void | Promise<void>
};

export interface Ok<TData = unknown> {
  _type: 'Ok';
  data: TData;
  match: (callback: MatchCallback<TData, never>) => void | Promise<void>;
};

export interface Err<TReason = 'unknown'> {
  _type: 'Err';
  data: TReason;
  match: (callback: MatchCallback<never, TReason>) => void | Promise<void>;
}

export type Result<TSuccessData = unknown,TErrorReason = 'unknown' > = Ok<TSuccessData> | Err<TErrorReason>;

export function Ok<TData = unknown>(data: TData): Ok<TData> extends Ok<infer TData> ? Ok<TData> : never {
  return {
    _type: 'Ok' as const,
    data,
    match: async function(
      {
        Ok: okCallback,
        Err: _
      }: {
        Ok: (data: TData) => void | Promise<void>,
        Err: (err: never) => void | Promise<void>
      }
    ) {
      const result = okCallback(data);

      if (result instanceof Promise) {
        await result;
      }
    },
  };
}

export function Err<TReason = 'unknown'>(data: TReason): Err<TReason> extends Err<infer TReason> ? Err<TReason> : never {
  return {
    _type: 'Err' as const,
    data,
    match: async function(
      {
        Ok: _,
        Err: errCallback
      }: {
        Ok: (data: never) => void | Promise<void>,
        Err: (err: TReason) => void | Promise<void>
      }
    ) {
      const result = errCallback(data);

      if(result instanceof Promise) {
        await result;
      }
    },
  }
}

export function Result () {
  throw new Error('Not implemented');
};

Result.match = async function<TData, TReason, TResult>(
  result: Result<TData, TReason>,
  {
    Ok: okCallback,
    Err: errCallback
  }: {
    Ok: (data: TData) => void | Promise<TResult>,
    Err: (err: TReason) => void | Promise<TResult>
  }
) {
  if (isOk(result)) {
    const callbackResult = okCallback(result.data);

    if(callbackResult instanceof Promise) {
      await callbackResult;
    }

    return callbackResult;
  } else {
    const callbackResult = errCallback(result.data);

    if(callbackResult instanceof Promise) {
      await callbackResult;
    }

    return callbackResult;
  }
}

export function isOk<R extends Result<unknown, unknown>>(result: R): result is Extract<R, Ok<unknown>> {
  return result._type == 'Ok';
}

export function isErr<R extends Result<unknown, unknown>>(result: R): result is Extract<R, Err<unknown>> {
  return result._type == 'Err';
}

export function tryResult<TData, TError = Error>(callback: () => TData): Result<TData, TError>;
export function tryResult<TData, TError = Error>(callback: Promise<TData>): Promise<Result<TData, TError>>;
export function tryResult<TData, TError = Error>(callback: Promise<TData> | (() => TData)): Result<TData, TError> | Promise<Result<TData, TError>> {
  if (callback instanceof Promise) {
    return callback
      .then((data) => Ok(data))
      .catch((error) => Err(error as TError));
  }

  try {
    return Ok(callback());
  } catch (error) {
    return Err(error as TError);
  }
}