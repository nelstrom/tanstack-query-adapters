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
import { fixture, defineCE } from '@open-wc/testing';
import sinon from 'sinon';

@customElement('test-component')
class TestComponent extends LitElement {
  queryKey: string = 'test';
  query = new Query<string, Error, string, QueryKey>(this, {
    queryKey: [this.queryKey],
    queryFn: () => Promise.resolve('test data'),
  });

  override render() {
    return html`<div>${this.query.data}</div>`;
  }
}

defineCE(TestComponent);

describe('Query', () => {
  it('initializes with the correct initial state', async () => {
    const el = await fixture<TestComponent>('<test-component></test-component>');
    assert.equal(el.query.status, 'pending');
  });

  it('updates its state on successful data fetching', async () => {
    const el = await fixture<TestComponent>('<test-component></test-component>');
    await el.updateComplete;
    assert.equal(el.query.status, 'success');
    assert.equal(el.query.data, 'test data');
  });

  it('updates its state on query failure', async () => {
    @customElement('error-component')
    class ErrorComponent extends LitElement {
      queryKey: string = 'error';
      query = new Query<never, Error, never, QueryKey>(this, {
        queryKey: [this.queryKey],
        queryFn: () => Promise.reject(new Error('test error')),
      });

      override render() {
        return html`<div>${this.query.error?.message}</div>`;
      }
    }

    defineCE(ErrorComponent);
    const el = await fixture<ErrorComponent>('<error-component></error-component>');
    await el.updateComplete;
    assert.equal(el.query.status, 'error');
    assert.equal(el.query.error?.message, 'test error');
  });

  it('unsubscribes from the QueryObserver when disconnected', async () => {
    const el = await fixture<TestComponent>('<test-component></test-component>');
    const observer = (el.query as any).observer as QueryObserver;
    const destroySpy = sinon.spy(observer, 'destroy');
    el.disconnectedCallback();
    assert(destroySpy.calledOnce);
  });
});