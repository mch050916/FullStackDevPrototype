// One paper docket hanging from a rail. The body is projected so each page decides what it prints.
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-docket',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[style.--i]': 'index()' },
  template: `
    <a class="docket" [routerLink]="link()">
      <span class="clip" aria-hidden="true"></span>
      <span class="docket-meta"><span>{{ metaLeft() }}</span><span>{{ metaRight() }}</span></span>
      <h3>{{ title() }}</h3>
      <ng-content />
    </a>
  `,
  styles: `
    :host { display: block; }
    a { min-height: 100%; transition: translate 200ms var(--ease-out), filter 200ms; }
    a:hover { translate: 0 3px; }
    a:focus-visible { outline: 3px solid var(--fire); outline-offset: 3px; }
    .clip { width: 34px; height: 8px; margin: calc(-1 * var(--s4)) auto 0; background: var(--steel-lo); border-radius: 0 0 3px 3px; }
  `,
})
export class Docket {
  link = input.required<string | unknown[]>();
  title = input.required<string>();
  metaLeft = input('');
  metaRight = input('');
  index = input(0);
}
