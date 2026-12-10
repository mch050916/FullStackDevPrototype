import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Api, Role, errorMessage } from '../api';
import { Session } from '../session';

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="wrap">
      <section class="intro">
        <p class="mark">CloudKitchen<b>Pro</b></p>
        <h1>Your recipes and your pantry, on one pass.</h1>
        <p>See which recipes you can cook with what's already in stock, and what needs using first.</p>
        <div class="demo">
          <p><strong>Demo accounts</strong> (after <code>npm run seed</code>)</p>
          <button type="button" class="btn btn-steel" (click)="fillDemo('chef')">Use chef demo</button>
          <button type="button" class="btn btn-steel" (click)="fillDemo('admin')">Use admin demo</button>
        </div>
      </section>

      <form class="docket card" (ngSubmit)="submit()" novalidate>
        <h2>{{ mode() === 'login' ? 'Welcome back' : 'Open a new account' }}</h2>

        @if (error()) { <p class="alert" role="alert">{{ error() }}</p> }

        @if (mode() === 'register') {
          <label class="field"><span>Full name</span>
            <input class="input" name="fullname" [(ngModel)]="fullname" required minlength="2" autocomplete="name" />
          </label>
          <label class="field"><span>Role</span>
            <select class="input" name="role" [(ngModel)]="role">
              <option value="chef">Chef</option>
              <option value="manager">Manager</option>
            </select>
          </label>
        }
        <label class="field"><span>Email</span>
          <input class="input" type="email" name="email" [(ngModel)]="email" required autocomplete="email" />
        </label>
        <label class="field"><span>Password</span>
          <input class="input" type="password" name="password" [(ngModel)]="password" required
            [attr.autocomplete]="mode() === 'login' ? 'current-password' : 'new-password'" />
          @if (mode() === 'register') {
            <small class="hint">8+ characters with upper and lower case, a number and a symbol.</small>
          }
        </label>

        <button class="btn btn-fire" type="submit" [disabled]="busy()">
          {{ busy() ? 'One moment…' : mode() === 'login' ? 'Sign in' : 'Create account' }}
        </button>
        <p class="switch">
          @if (mode() === 'login') {
            New here? <button type="button" class="link" (click)="toggle()">Create an account</button>
          } @else {
            Already have one? <button type="button" class="link" (click)="toggle()">Sign in</button>
          }
        </p>
      </form>
    </div>
  `,
  styles: `
    .wrap { min-height: 100dvh; display: grid; grid-template-columns: 1.1fr 420px; gap: var(--s8); align-items: center; width: min(1100px, 100% - 2 * var(--s5)); margin-inline: auto; padding-block: var(--s7); }
    .mark { font: 800 1rem/1 var(--sans); font-stretch: 70%; letter-spacing: 0.04em; text-transform: uppercase; margin-bottom: var(--s6); }
    .mark b { color: var(--fire); margin-left: 3px; }
    h1 { font-size: clamp(2.2rem, 4.5vw, 3.6rem); font-stretch: 70%; max-width: 14ch; }
    .intro > p:not(.mark) { color: var(--on-pass-dim); font-size: 1.1rem; margin-top: var(--s4); max-width: 46ch; }
    .demo { display: flex; flex-wrap: wrap; align-items: center; gap: var(--s2); margin-top: var(--s6); padding-top: var(--s4); border-top: 1px solid var(--pass-line); }
    .demo p { width: 100%; color: var(--on-pass-dim); font-size: 0.9rem; }
    .demo strong { color: var(--on-pass); }
    code { font: 0.85em var(--mono); color: var(--on-pass); }
    .card { gap: var(--s4); padding: var(--s5) var(--s5) calc(var(--s6) + 7px); font-family: var(--sans); font-size: 0.95rem; }
    .card h2 { font-size: 1.6rem; font-stretch: 75%; }
    .card .btn-fire { justify-content: center; min-height: 44px; }
    .switch { color: var(--ink-dim); font-size: 0.9rem; }
    .link { background: none; border: 0; padding: 0; color: var(--fire-ink); font-weight: 650; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
    @media (max-width: 860px) { .wrap { grid-template-columns: 1fr; gap: var(--s6); } }
  `,
})
export class Login {
  private api = inject(Api);
  private session = inject(Session);
  private router = inject(Router);

  returnTo = input<string>();

  protected mode = signal<'login' | 'register'>('login');
  protected busy = signal(false);
  protected error = signal('');
  protected email = '';
  protected password = '';
  protected fullname = '';
  protected role: Role = 'chef';

  protected toggle() {
    this.mode.update((m) => (m === 'login' ? 'register' : 'login'));
    this.error.set('');
  }

  protected fillDemo(who: 'chef' | 'admin') {
    this.mode.set('login');
    this.email = `${who}@cloudkitchen.test`;
    this.password = 'Kitchen#2025';
    this.submit();
  }

  protected submit() {
    if (!this.email.trim() || !this.password || (this.mode() === 'register' && this.fullname.trim().length < 2)) {
      this.error.set(this.mode() === 'login' ? 'Enter your email and password.' : 'Fill in your name, email and password.');
      return;
    }
    this.busy.set(true);
    this.error.set('');
    const call = this.mode() === 'login'
      ? this.api.login(this.email, this.password)
      : this.api.register({ email: this.email, password: this.password, fullname: this.fullname, role: this.role });
    call.subscribe({
      next: (data) => {
        this.session.start(data);
        const target = this.returnTo();
        this.router.navigateByUrl(target?.startsWith('/') && !target.startsWith('//') ? target : '/');
      },
      error: (err) => {
        this.error.set(errorMessage(err));
        this.busy.set(false);
      },
    });
  }
}
