# @tanstack/ember-query

`@tanstack/ember-query` provides a decorator for [Ember.js](https://emberjs.com/) that makes it easy to fetch, cache, synchronize, and update server state in your Ember applications. It is a thin wrapper around [@tanstack/query-core](https://tanstack.com/query/v5/docs/core/overview), providing a developer experience that is familiar to users of `react-query`, `vue-query`, etc.

## Installation

`@tanstack/ember-query` has a peer dependency on `@tanstack/query-core`.

```bash
npm install @tanstack/query-core @tanstack/ember-query
```

or via yarn:

```bash
yarn add @tanstack/query-core @tanstack/ember-query
```

## Usage

### Creating a QueryClient Service

To manage the `QueryClient` instance across your application, you should define it as an Ember service. The `@query` decorator will automatically look up and use a service named `query-client`.

First, generate the service using the Ember CLI:

```bash
ember generate service query-client
```

Then, initialize the `QueryClient` within the generated service file:

```typescript
// app/services/query-client.js
import { QueryClient } from '@tanstack/query-core';
import Service from '@ember/service';

export default class QueryClientService extends Service {
  // You can pass default options to the QueryClient constructor here
  instance = new QueryClient();
}
```

### Using the `@query` decorator

The `@query` decorator is used to fetch and cache data from a server. Apply it to a property in any Glimmer component.

Here's an example of a component that fetches and displays a list of todos using the modern `.gjs` template-tag format.

```gjs
// app/components/todos-list.gjs
import Component from '@glimmer/component';
import { query } from '@tanstack/ember-query';

const fetchTodos = async () => {
  const response = await fetch('https://jsonplaceholder.typicode.com/todos');
  if (!response.ok) {
    throw new Error('Network response was not ok');
  }
  return response.json();
};

export default class TodosList extends Component {
  @query({
    queryKey: ['todos'],
    queryFn: fetchTodos,
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
  todos;

  <template>
    {{#if this.todos.isLoading}}
      <div>Loading...</div>
    {{else if this.todos.isError}}
      <div>Error: {{this.todos.error.message}}</div>
    {{else if this.todos.isSuccess}}
      <ul>
        {{#each this.todos.data as |todo|}}
          <li>{{todo.title}}</li>
        {{/each}}
      </ul>
    {{/if}}
  </template>
}
```

The decorated `todos` property is a reactive object that provides status properties like `isLoading`, `isSuccess`, and `isError`, along with the `data` or `error` returned from the query function. Your component's template will automatically update as the query state changes.