import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

// The page shell: the product name and the routed page in one main landmark.
@Component({
  selector: 'bp-root',
  imports: [RouterOutlet],
  template: `
    <header class="shell-header">
      <p class="shell-name">Blueprints</p>
    </header>
    <main class="shell-main">
      <router-outlet />
    </main>
  `,
  styles: `
    :host {
      display: block;
      min-height: 100vh;
    }
    .shell-header {
      padding: var(--bx-space-3) var(--bx-space-5);
      border-bottom: 1px solid var(--bx-border);
    }
    .shell-name {
      margin: 0;
      font-weight: var(--bx-font-weight-bold);
    }
    .shell-main {
      padding: var(--bx-space-5);
    }
  `,
})
export class App {}
