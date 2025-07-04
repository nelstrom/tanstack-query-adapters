import { LitElement, html } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { QueryClient } from '@tanstack/query-core';
import { Mutation, Query } from '@nelstrom/lit-query';

// Define a type for a Todo
export type Todo = {
  id: number;
  title: string;
  completed: boolean;
};

// 1. Create a QueryClient instance
export const queryClient = new QueryClient();

// 2. Create a mock database
let todos: Array<Todo> = [
  { id: 1, title: 'Learn Lit', completed: true },
  { id: 2, title: 'Learn TanStack Query', completed: true },
  { id: 3, title: 'Build a demo app', completed: false },
];
let nextTodoId = 4;

// 3. Implement mock API functions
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
// Component demonstrating the Query controller
// =================================================================

@customElement('todos-list')
export class TodosList extends LitElement {
  client = queryClient;

  @state()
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

// =================================================================
// Component demonstrating the Mutation controller
// =================================================================

@customElement('add-todo')
export class AddTodo extends LitElement {
  client = queryClient;

  @state()
  mutation = new Mutation(this, {
    mutationFn: createTodo,
    onSuccess: () => {
      return this.client.invalidateQueries({ queryKey: ['todos'] });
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

// =================================================================
// Component combining Query and Mutation
// =================================================================

@customElement('todos-manager')
export class TodosManager extends LitElement {
  client = queryClient;

  @state()
  query = new Query(this, {
    queryKey: ['todos'],
    queryFn: fetchTodos,
  });

  @state()
  mutation = new Mutation(this, {
    mutationFn: createTodo,
    onSuccess: () => {
      return this.client.invalidateQueries({ queryKey: ['todos'] });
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
