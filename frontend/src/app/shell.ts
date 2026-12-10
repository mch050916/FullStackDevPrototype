import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Icon } from './icon';
import { Session } from './session';

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a class="skip" href="#main">Skip to content</a>
    <header class="bar">
      <a class="mark" routerLink="/" aria-label="CloudKitchen Pro, the pass">
        <span class="mark-hook" aria-hidden="true"></span>CloudKitchen<b>Pro</b>
      </a>
      <nav aria-label="Main">
        <a routerLink="/" routerLinkActive="on" [routerLinkActiveOptions]="{ exact: true }">The pass</a>
        <a routerLink="/recipes" routerLinkActive="on">Recipes</a>
        <a routerLink="/pantry" routerLinkActive="on">Prep list</a>
      </nav>
      @if (session.user(); as user) {
        <div class="who">
          <span class="person"><span>{{ user.fullname }}</span> <span class="role">{{ user.role }}</span></span>
          <button class="btn btn-steel" type="button" (click)="session.end()" aria-label="Sign out"><app-icon name="out" /><span class="label">Sign out</span></button>
        </div>
      }
    </header>
    <main id="main"><router-outlet /></main>
  `,
  styles: `
    .skip { position: absolute; left: -999px; top: 8px; background: var(--paper); color: var(--ink); padding: 8px 12px; z-index: 10; }
    .skip:focus { left: 8px; }
    .bar {
      display: flex; align-items: center; gap: var(--s6); flex-wrap: wrap;
      padding: var(--s3) var(--s5); background: var(--pass-deep); border-bottom: 1px solid var(--pass-line);
      position: sticky; top: 0; z-index: 5;
    }
    .mark { display: flex; align-items: center; gap: var(--s2); text-decoration: none; font: 800 1.05rem/1 var(--sans); font-stretch: 70%; letter-spacing: 0.04em; text-transform: uppercase; }
    .mark b { color: var(--fire); margin-left: 3px; }
    .mark-hook { width: 18px; height: 22px; border: 3px solid var(--steel); border-bottom: 0; border-radius: 9px 9px 0 0; position: relative; }
    .mark-hook::after { content: ''; position: absolute; left: -6px; right: -6px; bottom: 0; height: 4px; background: var(--steel-hi); border-radius: 2px; }
    nav { display: flex; gap: var(--s1); }
    nav a {
      padding: var(--s2) var(--s3); text-decoration: none; color: var(--on-pass-dim);
      font-weight: 600; font-stretch: 90%; border-bottom: 2px solid transparent;
    }
    nav a:hover { color: var(--on-pass); }
    nav a.on { color: var(--on-pass); border-bottom-color: var(--fire); }
    .who { margin-left: auto; display: flex; align-items: center; gap: var(--s4); font-size: 0.9rem; }
    .role { font: 600 0.68rem var(--mono); letter-spacing: 0.08em; text-transform: uppercase; color: var(--on-pass-dim); border: 1px solid var(--pass-line); padding: 2px 6px; border-radius: var(--radius); }
    @media (max-width: 720px) {
      .bar { gap: var(--s3); padding: var(--s3) var(--s4); }
      nav { order: 3; width: 100%; overflow-x: auto; margin-inline: calc(-1 * var(--s3)); }
      .person, .label { display: none; }
      .who .btn { padding: 0 var(--s3); }
    }
  `,
})
export class Shell {
  protected session = inject(Session);
}
