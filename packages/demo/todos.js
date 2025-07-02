import { LitElement, html } from 'lit';
import { QueryClient } from '@tanstack/query-core';
import { Query, Mutation } from '@nelstrom/lit-query';

// 1. Create a QueryClient instance
export const queryClient = new QueryClient();

// 2. Create a mock database
let todos = [
  { id: 1, title: 'Learn Lit', completed: true },
  { id: 2, title: 'Learn TanStack Query', completed: true },
  { id: 3, title: 'Build a demo app', completed: false },
];
let nextTodoId = 4;

// 3. Implement mock API functions
const fetchTodos = async () => {
  console.log('Fetching todos...');
  await new Promise((r) => setTimeout(r, 500));
  console.log('Fetched todos:', todos);
  return [...todos];
};

const createTodo = async (title) => {
  console.log('Creating todo:', title);
  await new Promise((r) => setTimeout(r, 500));
  const newTodo = {
    id: nextTodoId++,
    title,
    completed: false,
  };
  todos = [...todos, newTodo];
  console.log('Created todo:', newTodo);
  return newTodo;
};

// =================================================================
// Component demonstrating the Query controller
// =================================================================

export class TodosList extends LitElement {
  client = queryClient;

  query = new Query(this, {
    queryKey: ['todos'],
    queryFn: fetchTodos,
  });

  render() {
    const { status, data, error } = this.query;

    return html`
      <h3>Query-only Todo List</h3>
      ${(() => {
        if (status === 'pending') {
          return html`<div>Loading...</div>`;
        }
        if (status === 'error') {
          return html`<div>Error: ${error?.message}</div>`;
        }
        if (status === 'success') {
          return html`
            <ul>
              ${data?.map((todo) => html`<li>${todo.title}</li>`)}
            </ul>
          `;
        }
        return null;
      })()}
    `;
  }
}
customElements.define('todos-list', TodosList);

// =================================================================
// Component demonstrating the Mutation controller
// =================================================================

export class AddTodo extends LitElement {
  client = queryClient;

  mutation = new Mutation(this, {
    mutationFn: createTodo,
    onSuccess: () => {
      return this.client.invalidateQueries({ queryKey: ['todos'] });
    },
  });

  _handleSubmit(event) {
    event.preventDefault();
    const form = event.target;
    const formData = new FormData(form);
    const title = formData.get('title');
    if (title) {
      this.mutation.mutate(title);
      form.reset();
    }
  }

  render() {
    return html`
      <h3>Mutation-only Add Todo</h3>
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
          return html`<p>Error: ${this.mutation.error?.message}</p>`;
        }
        if (this.mutation.isSuccess) {
          return html`<p>Todo created: ${this.mutation.data?.title}</p>`;
        }
        if (this.mutation.isIdle) {
          return html`<p>Ready to add a todo.</p>`;
        }
        return null;
      })()}
    `;
  }
}
customElements.define('add-todo', AddTodo);

// =================================================================
// Component combining Query and Mutation
// =================================================================

export class TodosManager extends LitElement {
  client = queryClient;

  query = new Query(this, {
    queryKey: ['todos'],
    queryFn: fetchTodos,
  });

  mutation = new Mutation(this, {
    mutationFn: createTodo,
    onSuccess: () => {
      return this.client.invalidateQueries({ queryKey: ['todos'] });
    },
  });

  _handleSubmit(event) {
    event.preventDefault();
    const form = event.target;
    const formData = new FormData(form);
    const title = formData.get('title');
    if (title) {
      this.mutation.mutate(title);
      form.reset();
    }
  }

  render() {
    return html`
      <div>
        <h3>Combined Query & Mutation</h3>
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
            return html`<p>Error creating todo: ${this.mutation.error?.message}</p>`;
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
            return html`<div>Error fetching todos: ${this.query.error?.message}</div>`;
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
customElements.define('todos-manager', TodosManager);