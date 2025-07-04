import { LitElement, html } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { consume } from '@lit/context';
import { Mutation, Query, queryClientContext } from '@nelstrom/lit-query';
import type { Context } from '@lit/context';
import type { QueryClient } from '@tanstack/query-core';
import type { Todo } from './todos.js';

// 1. Create a mock database
let todos: Array<Todo> = [
  { id: 1, title: 'Learn Lit', completed: true },
  { id: 2, title: 'Learn TanStack Query', completed: true },
  { id: 3, title: 'Build a demo app', completed: false },
];
let nextTodoId = 4;

// 2. Implement mock API functions
const fetchTodos = async (): Promise<Array<Todo>> => {
  console.log('Fetching todos...');
  await new Promise((r) => setTimeout(r, 500));
  console.log('Fetched todos:', todos);
  return [...todos];
};

const createTodo = async (title: string): Promise<Todo> => {
  console.log('Creating todo:', title);
  await new Promise((r) => setTimeout(r, 500));
  const newTodo: Todo = {
    id: nextTodoId++,
    title,
    completed: false,
  };
  todos = [...todos, newTodo];
  console.log('Created todo:', newTodo);
  return newTodo;
};

// =================================================================
// Component combining Query and Mutation, using context
// =================================================================

@customElement('todos-manager-provider')
export class TodosManagerProvider extends LitElement {
  @consume({
    context: queryClientContext as Context<unknown, QueryClient>,
    subscribe: true,
  })
  @property({ attribute: false })
  client?: QueryClient;

  @state()
  query = new Query(this, {
    queryKey: ['todos'],
    queryFn: fetchTodos,
  });

  @state()
  mutation = new Mutation(this, {
    mutationFn: createTodo,
    onSuccess: () => {
      return this.client?.invalidateQueries({ queryKey: ['todos'] });
    },
  });

  _handleSubmit(event: Event) {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    const formData = new FormData(form);
    const title = formData.get('title') as string;
    if (title) {
      this.mutation.mutate(title);
      form.reset();
    }
  }

  render() {
    if (!this.client) {
      return html`<div>Initializing...</div>`;
    }

    return html`
      <div>
        <h3>Combined Query & Mutation (Provider)</h3>
        <form @submit=${this._handleSubmit}>
          <input type="text" name="title" required />
          <button type="submit" ?disabled=${this.mutation.isPending}>
            ${this.mutation.isPending ? 'Adding...' : 'Add Todo'}
          </button>
        </form>
        ${(() => {
          if (this.mutation.isPending) {
            return html`<p>Creating todo...</p>`;
          }
          if (this.mutation.isError) {
            return html`<p>
              Error creating todo: ${this.mutation.error?.message}
            </p>`;
          }
          return null;
        })()}
      </div>

      <hr />

      <div>
        ${(() => {
          if (this.query.status === 'pending') {
            return html`<div>Loading todos...</div>`;
          }
          if (this.query.status === 'error') {
            return html`<div>
              Error fetching todos: ${this.query.error?.message}
            </div>`;
          }
          if (this.query.status === 'success') {
            return html`
              <ul>
                ${this.query.data?.map((todo) => html`<li>${todo.title}</li>`)}
              </ul>
            `;
          }
          return null;
        })()}
      </div>
    `;
  }
}
