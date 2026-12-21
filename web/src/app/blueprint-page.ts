import { Component } from '@angular/core';
import { BxEmptyState } from '@schemforge/bricks/patterns';

// One blueprint's page (F-004). Empty until F-004-T01 adds the parts list, notes and files.
@Component({
  selector: 'bp-blueprint-page',
  imports: [BxEmptyState],
  template: `
    <h1 class="page-title">Blueprint</h1>
    <bx-empty-state title="No blueprint open" hint="Pick a blueprint to see its parts list, files and notes." />
  `,
  styles: `
    .page-title {
      margin: 0 0 var(--bx-space-4);
    }
  `,
})
export class BlueprintPage {}
