import { LitElement, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { QueryClient } from '@tanstack/query-core';
import { assert, fixture, html as testHtml, waitUntil } from '@open-wc/testing';
import sinon from 'sinon';
import { Mutation } from '../src/mutation';
import type { TemplateResult } from 'lit';

type Post = {
  id: number;
  success: boolean;
};

@customElement('mutation-test-component')
class MutationTestComponent extends LitElement {
  @property({ type: Object })
  public client!: QueryClient;

  public mutation: Mutation<Post, Error, { id: number }> = new Mutation(this, {
    mutationFn: async (vars: { id: number }): Promise<Post> => {
      return Promise.resolve({ success: true, id: vars.id });
    },
  });

  override render(): TemplateResult {
    return html`
      <div>
        <p>Status: ${this.mutation.status}</p>
      </div>
    `;
  }
}

describe('Mutation', () => {
  it('should initialize with the correct initial state', async () => {
    const client = new QueryClient();
    const el = await fixture<MutationTestComponent>(
      testHtml`<mutation-test-component .client=${client}></mutation-test-component>`,
    );

    assert.equal(el.mutation.status, 'idle');
  });

  it('should update state on successful mutation and trigger re-render', async () => {
    const client = new QueryClient();
    const el = await fixture<MutationTestComponent>(
      testHtml`<mutation-test-component .client=${client}></mutation-test-component>`,
    );

    el.mutation.mutate({ id: 1 });

    await waitUntil(() => el.mutation.status === 'success');

    assert.equal(el.mutation.status, 'success');
    assert.deepEqual(el.mutation.data, { success: true, id: 1 });
  });

  it('should update state on failed mutation and trigger re-render', async () => {
    const client = new QueryClient();

    @customElement('failing-mutation-component')
    class FailingMutationComponent extends LitElement {
      @property({ type: Object })
      public client!: QueryClient;

      public mutation: Mutation<unknown, Error, { id: number }> = new Mutation(
        this,
        {
          mutationFn: async (_vars: { id: number }): Promise<unknown> => {
            return Promise.reject(new Error('Mutation failed'));
          },
        },
      );

      override render(): TemplateResult {
        return html`
          <div>
            <p>Status: ${this.mutation.status}</p>
          </div>
        `;
      }
    }

    const el = await fixture<FailingMutationComponent>(
      testHtml`<failing-mutation-component .client=${client}></failing-mutation-component>`,
    );

    el.mutation.mutate({ id: 1 }).catch(() => {});

    await waitUntil(() => el.mutation.status === 'error');

    assert.equal(el.mutation.status, 'error');
    assert.instanceOf(el.mutation.error, Error);
    assert.equal(el.mutation.error.message, 'Mutation failed');
  });

  it('should unsubscribe from the mutation observer when the host is disconnected', async () => {
    const client = new QueryClient();
    const el = await fixture<MutationTestComponent>(
      testHtml`<mutation-test-component .client=${client}></mutation-test-component>`,
    );

    const mutation = el.mutation as any;
    const unsubscribeSpy = sinon.spy(mutation, 'unsubscribe');

    el.remove();

    assert.isTrue(unsubscribeSpy.calledOnce);
  });
});
