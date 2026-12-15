import { TestBed } from '@angular/core/testing';
import { BlueprintPage } from './blueprint-page';

describe('BlueprintPage', () => {
  it('is empty until a blueprint is open, and says what to do', async () => {
    const fixture = TestBed.createComponent(BlueprintPage);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('h1')?.textContent).toBe('Blueprint');
    expect(element.textContent).toContain('No blueprint open');
    expect(element.textContent).toContain('Pick a blueprint to see its parts list, files and notes.');
  });
});
