import type { Routes } from '@angular/router';
import { BlueprintPage } from './blueprint-page';

// Main routes; the axe pass (web/e2e/axe.test.mjs) scans each one, so a new main page is added there too.
export const routes: Routes = [
  { path: '', component: BlueprintPage, title: 'SchemForge' },
  { path: '**', redirectTo: '' },
];
