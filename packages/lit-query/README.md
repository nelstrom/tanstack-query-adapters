# lit-query

`lit-query` provides a set of reactive controllers for [Lit](https://lit.dev) that make it easy to fetch, cache, synchronize, and update server state in your Lit applications. It is a thin wrapper around [@tanstack/query-core](https://tanstack.com/query/v5/docs/core/overview), providing a developer experience that is familiar to users of `react-query`, `vue-query`, etc.

## Installation

`lit-query` has a peer dependency on `@tanstack/query-core`.

```bash
npm install @tanstack/query-core lit-query
```

or via yarn:

```bash
yarn add @tanstack/query-core lit-query
```

## Usage

### Creating a QueryClient

First, you need to create a `QueryClient` instance. In the future, this will likely be provided via a context API, but for now, you need to create it and pass it to your controllers manually.

It's good practice to create the client in its own module.

```typescript
// src/query-client.ts
import { QueryClient } from '@tanstack/query-core';

export const queryClient = new QueryClient();
```

### Using the `Query` controller

The `Query` controller is used to fetch and cache data from a server.

Here's an example of a component that fetches and displays a list of todos.

```typescript
// src/components/todos-list.ts
import { LitElement, html } from 'lit';
import { customElement } from 'lit/decorators.js';
import { Query } from 'lit-query';
import { queryClient } from '../query-client';

interface Todo {
  id: number;
  title: string;
  completed: boolean;
}

const fetchTodos = async (): Promise<Todo[]> => {
  // Simulate a network delay
  await new Promise((r) => setTimeout(r, 1000));
  const response = await fetch('https://jsonplaceholder.typicode.com/todos');
  if (!response.ok) {
    throw new Error('Network response was not ok');
  }
  return response.json();
};

@customElement('todos-list')
export class TodosList extends LitElement {
  private query = new Query<Todo[], Error>(this, {
    queryKey: ['todos'],
    queryFn: fetchTodos,
    client: queryClient,
  });

  render() {
    const { status, data, error } = this.query;

    if (status.isLoading) {
      return html`<div>Loading...</div>`;
    }

    if (status.isError) {
      return html`<div>Error: ${error.message}</div>`;
    }

    return html`
      <ul>
        ${data?.map((todo) => html`<li>${todo.title}</li>`)}
      </ul>
    `;
  }
}
```

#### The `render` helper

The `Query` controller also provides a `render` method that can help reduce boilerplate when handling different states.

```typescript
// ...
  render() {
    return html`
      ${this.query.render({
        loading: () => html`<div>Loading...</div>`,
        success: (data) => html`
          <ul>
            ${data.map((todo) => html`<li>${todo.title}</li>`)}
          </ul>
        `,
        error: (error) => html`<div>Error: ${error.message}</div>`,
      })}
    `;
  }
// ...
```

### Using the `Mutation` controller

The `Mutation` controller is used to create, update, or delete data on the server.

This component shows a form to create a new todo.

```typescript
// src/components/add-todo.ts
import { LitElement, html } from 'lit';
import { customElement } from 'lit/decorators.js';
import { Mutation } from 'lit-query';
import { queryClient } from '../query-client';

interface Todo {
  id: number;
  title: string;
}

const createTodo = async (title: string): Promise<Todo> => {
  // Simulate a network delay
  await new Promise((r) => setTimeout(r, 1000));
  const response = await fetch('https://jsonplaceholder.typicode.com/todos', {
    method: 'POST',
    body: JSON.stringify({
      title,
      completed: false,
      userId: 1,
    }),
    headers: {
      'Content-type': 'application/json; charset=UTF-8',
    },
  });
  if (!response.ok) {
    throw new Error('Network response was not ok');
  }
  return response.json();
};

@customElement('add-todo')
export class AddTodo extends LitElement {
  private mutation = new Mutation<Todo, Error, { title: string }>(this, {
    mutationFn: (variables) => createTodo(variables.title),
    client: queryClient,
  });

  private _handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    const formData = new FormData(form);
    const title = formData.get('title') as string;
    if (title) {
      this.mutation.mutate({ title });
      form.reset();
    }
  }

  render() {
    return html`
      <form @submit=${this._handleSubmit}>
        <input type="text" name="title" required />
        <button type="submit" ?disabled=${this.mutation.status.isPending}>
          ${this.mutation.status.isPending ? 'Adding...' : 'Add Todo'}
        </button>
      </form>

      ${this.mutation.render({
        success: (data) => html`<p>Todo created: ${data.title}</p>`,
        error: (error) => html`<p>Error: ${error.message}</p>`,
        idle: () => html`<p>Ready to add a todo.</p>`,
        pending: () => html`<p>Creating todo...</p>`,
      })}
    `;
  }
}
```

### Combining `Query` and `Mutation`

A common use case is to refetch a query after a mutation succeeds. `lit-query` makes this easy by allowing you to invalidate queries from the `onSuccess` callback of a mutation.

This component displays a list of todos and allows adding new ones. When a new todo is created, the list is automatically refreshed.

```typescript
// src/components/todos-manager.ts
import { LitElement, html } from 'lit';
import { customElement } from 'lit/decorators.js';
import { Query, Mutation } from 'lit-query';
import { queryClient } from '../query-client';

interface Todo {
  id: number;
  title: string;
}

// (fetchTodos and createTodo functions are the same as in previous examples)
const fetchTodos = async (): Promise<Todo[]> => {
  // ...
};
const createTodo = async (title: string): Promise<Todo> => {
  // ...
};

@customElement('todos-manager')
export class TodosManager extends LitElement {
  private query = new Query<Todo[], Error>(this, {
    queryKey: ['todos'],
    queryFn: fetchTodos,
    client: queryClient,
  });

  private mutation = new Mutation<Todo, Error, { title: string }>(this, {
    mutationFn: (variables) => createTodo(variables.title),
    onSuccess: () => {
      // Invalidate the 'todos' query to refetch the list
      return queryClient.invalidateQueries({ queryKey: ['todos'] });
    },
    client: queryClient,
  });

  private _handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    const formData = new FormData(form);
    const title = formData.get('title') as string;
    if (title) {
      this.mutation.mutate({ title });
      form.reset();
    }
  }

  render() {
    return html`
      <div>
        <h2>Add Todo</h2>
        <form @submit=${this._handleSubmit}>
          <input type="text" name="title" required />
          <button type="submit" ?disabled=${this.mutation.status.isPending}>
            ${this.mutation.status.isPending ? 'Adding...' : 'Add Todo'}
          </button>
        </form>
        ${this.mutation.render({
          error: (error) => html`<p>Error creating todo: ${error.message}</p>`,
          pending: () => html`<p>Creating todo...</p>`,
        })}
      </div>

      <hr />

      <div>
        <h2>Todos</h2>
        ${this.query.render({
          loading: () => html`<div>Loading todos...</div>`,
          success: (data) => html`
            <ul>
              ${data.map((todo) => html`<li>${todo.title}</li>`)}
            </ul>
          `,
          error: (error) =>
            html`<div>Error fetching todos: ${error.message}</div>`,
        })}
      </div>
    `;
  }
}
```
