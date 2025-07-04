import { createContext, provide } from '@lit/context';
import { LitElement, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import type { QueryClient } from '@tanstack/query-core';

export const queryClientContext = createContext<QueryClient>(
  Symbol('query-client-context'),
);

@customElement('query-client-provider')
export class QueryClientProvider extends LitElement {
  @provide({ context: queryClientContext })
  @property({ attribute: false })
  client!: QueryClient;

  render() {
    return html`<slot></slot>`;
  }
}
