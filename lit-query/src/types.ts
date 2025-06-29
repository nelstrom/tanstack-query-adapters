import {
  QueryObserverOptions,
  QueryKey,
  MutationObserverOptions,
} from '@tanstack/query-core';
import { LitElement } from 'lit';

export type QueryOptions<
  TQueryFnData,
  TError,
  TData,
  TQueryKey extends QueryKey = QueryKey
> = QueryObserverOptions<TQueryFnData, TError, TData, TQueryKey> & {
  host: LitElement;
};

export type MutationOptions<
  TData = unknown,
  TError = unknown,
  TVariables = void,
  TContext = unknown
> = MutationObserverOptions<TData, TError, TVariables, TContext> & {
  host: LitElement;
};