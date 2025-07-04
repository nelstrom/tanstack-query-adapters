import { QueryObserver } from '@tanstack/query-core';
import type {
  LitElement,
  ReactiveController,
  ReactiveControllerHost,
} from 'lit';
import type {
  QueryClient,
  QueryKey,
  QueryObserverOptions,
  QueryObserverResult,
} from '@tanstack/query-core';

export class Query<
  TQueryFnData,
  TError,
  TData,
  TQueryKey extends QueryKey = QueryKey,
> implements ReactiveController
{
  host: ReactiveControllerHost & LitElement;
  observer?: QueryObserver<TQueryFnData, TError, TData, TQueryKey>;
  options: QueryObserverOptions<TQueryFnData, TError, TData, TQueryKey>;

  data: TData | undefined;
  error: TError | null = null;
  status: QueryObserverResult<TData, TError>['status'] = 'pending';
  isFetching: QueryObserverResult<TData, TError>['isFetching'] = false;

  constructor(
    host: ReactiveControllerHost & LitElement,
    options: QueryObserverOptions<TQueryFnData, TError, TData, TQueryKey>,
  ) {
    (this.host = host).addController(this);
    this.options = options;
  }

  hostConnected() {
    this.tryInitializeObserver();
  }

  hostUpdated() {
    this.tryInitializeObserver();
  }

  private tryInitializeObserver() {
    if (this.observer) {
      return;
    }

    const queryClient = (this.host as any).client as QueryClient | undefined;

    if (queryClient) {
      this.observer = new QueryObserver<TQueryFnData, TError, TData, TQueryKey>(
        queryClient,
        this.options,
      );
      this.unsubscribe = this.observer.subscribe(
        (result: QueryObserverResult<TData, TError>) => {
          this.data = result.data;
          this.error = result.error ?? null;
          this.status = result.status;
          this.isFetching = result.isFetching;
          this.host.requestUpdate();
        },
      );
    }
  }

  private unsubscribe: () => void = () => {};

  hostDisconnected() {
    this.unsubscribe();
  }
}
