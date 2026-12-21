import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';

describe('App shell', () => {
  beforeEach(() => TestBed.configureTestingModule({ imports: [App], providers: [provideRouter(routes)] }));

  it('shows the product name and the blueprint page inside one main landmark', async () => {
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl('/');
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('header')?.textContent).toContain('SchemForge');
    expect(element.querySelectorAll('main').length).toBe(1);
    expect(element.querySelector('main h1')?.textContent).toBe('Blueprint');
    expect(element.querySelector('main bx-empty-state')).not.toBeNull();
  });

  it('sends an unknown path to the blueprint page', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/no-such-page');
    await fixture.whenStable();
    expect(router.url).toBe('/');
  });
});
