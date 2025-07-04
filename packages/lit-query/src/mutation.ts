import { MutationObserver } from '@tanstack/query-core';
import type {
  LitElement,
  ReactiveController,
  ReactiveControllerHost,
} from 'lit';
import type {
  MutateOptions,
  MutationObserverOptions,
  MutationObserverResult,
  MutationStatus,
  QueryClient,
} from '@tanstack/query-core';

export class Mutation<
  TData = unknown,
  TError = unknown,
  TVariables = void,
  TContext = unknown,
> implements ReactiveController
{
  host: ReactiveControllerHost & LitElement;
  observer?: MutationObserver<TData, TError, TVariables, TContext>;
  options: MutationObserverOptions<TData, TError, TVariables, TContext>;

  private unsubscribe: () => void = () => {};

  public status: MutationStatus = 'idle';
  public data: TData | undefined = undefined;
  public error: TError | null = null;
  public isPending = false;
  public isSuccess = false;
  public isError = false;
  public isIdle = true;

  constructor(
    host: ReactiveControllerHost & LitElement,
    options: MutationObserverOptions<TData, TError, TVariables, TContext>,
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
      this.observer = new MutationObserver(queryClient, this.options);
      this.unsubscribe = this.observer.subscribe(
        (
          result: MutationObserverResult<TData, TError, TVariables, TContext>,
        ) => {
          this.status = result.status;
          this.data = result.data;
          this.error = result.error;
          this.isPending = result.isPending;
          this.isSuccess = result.isSuccess;
          this.isError = result.isError;
          this.isIdle = result.isIdle;
          this.host.requestUpdate();
        },
      );
    }
  }

  hostDisconnected() {
    this.unsubscribe();
  }

  mutate(
    variables: TVariables,
    options?: MutateOptions<TData, TError, TVariables, TContext>,
  ) {
    return this.observer
      ? this.observer.mutate(variables, options)
      : Promise.reject(new Error('Mutation observer not initialized'));
  }
}
