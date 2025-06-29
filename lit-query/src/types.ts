import { QueryObserverOptions, QueryKey } from '@tanstack/query-core';
import { LitElement } from 'lit';

export type QueryOptions<
  TQueryFnData,
  TError,
  TData,
  TQueryKey extends QueryKey = QueryKey
> = QueryObserverOptions<TQueryFnData, TError, TData, TQueryKey> & {
  host: LitElement;
};