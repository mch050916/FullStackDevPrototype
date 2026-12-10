import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page">
      <div class="docket">
        <p class="docket-meta"><span>Ticket ???</span><span>404</span></p>
        <h1>This page has been 86'd.</h1>
        <p>Whatever was here is off the menu. It may have been deleted, or the link is wrong.</p>
        <span class="stamp">86'd</span>
        <a class="btn btn-ink" routerLink="/">Back to the pass</a>
      </div>
    </div>
  `,
  styles: `
    .docket { max-width: 420px; margin: var(--s7) auto; gap: var(--s4); font-family: var(--sans); font-size: 0.95rem; }
    h1 { font: 800 1.6rem/1.15 var(--mono); font-stretch: 80%; text-transform: uppercase; }
    .stamp { font-size: 1.1rem; }
    .btn { justify-self: start; align-self: flex-start; }
  `,
})
export class NotFound {}
