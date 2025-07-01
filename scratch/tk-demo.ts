import { LitElement, html } from "lit";
import { customElement, property } from "lit/decorators.js";
import {
  QueryObserver,
  QueryObserverOptions,
  QueryKey,
  QueryClient,
  QueryObserverResult,
} from "@tanstack/query-core";
import axios from "axios";

type RepoData = {
  name: string;
  description: string;
  subscribers_count: number;
  stargazer_count: number;
  forks_count: number;
};

const queryOptions = {
  queryKey: ["repoData"],
  queryFn: () => {
    axios.get<RepoData>("https://").then((res) => res.data);
  },
};

const client = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5000,
    },
  },
});

const defaultedOptions = client.defaultQueryOptions(queryOptions);

@customElement("panel-app")
export class LitApp extends LitElement {
  observer = new QueryObserver(client, defaultedOptions);
  unsubscribe?: () => void;

  @property()
  result = this.observer.getOptimisticResult(defaultedOptions);

  connectedCallback() {
    super.connectedCallback();

    this.unsubscribe = this.observer.subscribe(() => {
      console.log("updated");
      this.result = this.observer.trackResult(this.observer.getCurrentResult());
    });
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.unsubscribe?.();
  }

  render() {
    const { data, isFetching, isPending, error } = this.result;

    if (isPending) return "Loading...";

    if (error) return "An error has occurred " + error.message;

    return html`
      <div>
        <h1>${data.name}</h1>
        <p>${data.description}</p>
        <strong>${data.subscribers_count}</strong>
        <strong>${data.stargazer_count}</strong>
        <strong>${data.forks_count}</strong>
      </div>
    `;
  }
}
