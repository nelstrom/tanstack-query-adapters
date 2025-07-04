import { LitElement, html } from 'lit';
import { customElement } from 'lit/decorators.js';
import {
  Query
} from '../src/query';
import {
  QueryClient,
  QueryObserver,
  QueryKey,
  QueryObserverResult
} from '@tanstack/query-core';
import { assert } from '@esm-bundle/chai';
import { fixture, defineCE, waitUntil } from '@open-wc/testing';
import sinon from 'sinon';

@customElement('test-component')
class TestComponent extends LitElement {
  client = new QueryClient();
  queryKey: string = 'test';
  query = new Query<string, Error, string, QueryKey>(this, {
    queryKey: [this.queryKey],
    queryFn: () => new Promise(resolve => setTimeout(() => resolve('test data'), 10)),
  });

  override render() {
    return html`<div>${this.query.data}</div>`;
  }
}

describe('Query', () => {
  it('initializes with the correct initial state', async () => {
    const tag = defineCE(class extends TestComponent {});
    const el = await fixture<TestComponent>(`<${tag}></${tag}>`);
    assert.equal(el.query.status, 'pending');
  });

  it('updates its state on successful data fetching', async () => {
    const tag = defineCE(class extends TestComponent {});
    const el = await fixture<TestComponent>(`<${tag}></${tag}>`);
    await waitUntil(() => el.query.status === 'success');
    assert.equal(el.query.data, 'test data');
  });

  it('updates its state on query failure', async () => {
    class ErrorComponent extends LitElement {
      client = new QueryClient();
      queryKey: string = 'error';
      query = new Query<never, Error, never, QueryKey>(this, {
        queryKey: [this.queryKey],
        queryFn: () => Promise.reject(new Error('test error')),
        retry: false,
      });

      override render() {
        return html`<div>${this.query.error?.message}</div>`;
      }
    }

    const tag = defineCE(ErrorComponent);
    const el = await fixture<ErrorComponent>(`<${tag}></${tag}>`);
    await waitUntil(() => el.query.status === 'error', '', { timeout: 2000 });
    assert.equal(el.query.error?.message, 'test error');
  });

  it('unsubscribes from the QueryObserver when disconnected', async () => {
    const tag = defineCE(class extends TestComponent {});
    const el = await fixture<TestComponent>(`<${tag}></${tag}>`);
    const query = (el.query as any);
    const unsubscribeSpy = sinon.spy(query, 'unsubscribe');
    el.remove();
    assert(unsubscribeSpy.calledOnce);
  });
});