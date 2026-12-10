import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, map, of, startWith } from 'rxjs';
import { Api, Dashboard, Tally, amount, daysLeft, errorMessage, expiryStatus } from '../api';
import { Docket } from '../docket';
import { Icon } from '../icon';
import { Session } from '../session';

type State = { loading: boolean; data?: Dashboard; error?: string };

@Component({
  selector: 'app-pass',
  imports: [RouterLink, Docket, Icon, CurrencyPipe, DatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page">
      <div class="page-head">
        <div>
          <h1>{{ today | date: 'EEEE d MMMM' }}</h1>
          <p>{{ headline() }}</p>
        </div>
        <div class="actions">
          <a class="btn btn-steel" routerLink="/pantry/new"><app-icon name="plus" />Add to pantry</a>
          <a class="btn btn-fire" routerLink="/recipes/new"><app-icon name="plus" />New recipe</a>
        </div>
      </div>

      @let s = state();
      @if (s.loading) {
        <p class="loading">Printing dockets…</p>
      } @else if (s.error) {
        <p class="empty"><strong>The pass is empty right now</strong>{{ s.error }}</p>
      } @else if (s.data; as d) {
        <p class="tally num">
          <a routerLink="/recipes"><b>{{ d.counts.recipes }}</b> recipes</a>
          <a routerLink="/pantry"><b>{{ d.counts.inventory }}</b> in stock</a>
          <a routerLink="/pantry" [queryParams]="{ show: 'late' }" [class.late]="d.counts.expired"><b>{{ d.counts.expired }}</b> past use-by</a>
          <span><b>{{ d.inventoryValue | currency: 'AUD' : 'symbol-narrow' }}</b> stock value</span>
        </p>

        <section aria-labelledby="cook-now">
          <h2 class="section-title" id="cook-now">On the rail · cook now with what you have</h2>
          <div class="rail"></div>
          @if (d.suggestions.length) {
            <div class="rail-dockets">
              @for (sug of d.suggestions; track sug.id; let i = $index) {
                <app-docket [link]="['/recipes', sug.id]" [title]="sug.title" [index]="i"
                  [metaLeft]="sug.have + '/' + sug.total + ' stocked'" metaRight="#{{ i + 1 }}">
                  @if (sug.missing.length) {
                    <p>Still need:</p>
                    <ul>@for (m of sug.missing.slice(0, 4); track m) { <li class="miss">{{ m }}</li> }</ul>
                    @if (sug.missing.length > 4) { <p class="more">+{{ sug.missing.length - 4 }} more</p> }
                  } @else {
                    <p>Everything's in. Fire it.</p>
                  }
                  <span class="stamp" [class.ok]="sug.score === 100">{{ sug.score === 100 ? 'Ready' : sug.score + '% stocked' }}</span>
                </app-docket>
              }
            </div>
          } @else {
            <p class="empty rail-empty"><strong>Nothing on the rail yet</strong>Add recipes and pantry items; any recipe you can partly cook hangs here.</p>
          }
        </section>

        <div class="sheets">
          <section class="sheet" aria-labelledby="use-first">
            <h2 class="sheet-title" id="use-first">Use first · next 7 days <a routerLink="/pantry">Prep list</a></h2>
            @if (d.expiringSoon.length) {
              <ul class="lines">
                @for (item of d.expiringSoon; track item.id) {
                  @let st = status(item);
                  <li>
                    <a [routerLink]="['/pantry', item.id, 'edit']">{{ item.ingredientName }}</a>
                    <span class="qty num">{{ amount(item) }} · {{ item.location }}</span>
                    <span class="status {{ st.tone }}">{{ st.label }}</span>
                  </li>
                }
              </ul>
            } @else {
              <p class="empty"><strong>Nothing about to turn</strong>No pantry items expire in the next week.</p>
            }
          </section>

          <section class="sheet" aria-labelledby="where">
            <h2 class="sheet-title" id="where">Stock by location <a routerLink="/pantry">Prep list</a></h2>
            @if (d.byLocation.length) {
              <ul class="lines">
                @for (loc of d.byLocation; track loc.location) {
                  <li>
                    <a routerLink="/pantry" [queryParams]="{ where: loc.location }">{{ loc.location }}</a>
                    <span class="qty">{{ loc.items.join(', ') }}</span>
                    <span class="status num">{{ loc.items.length }}</span>
                  </li>
                }
              </ul>
            } @else {
              <p class="empty"><strong>The shelves are bare</strong><a routerLink="/pantry/new">Add your first item</a></p>
            }
          </section>

          @if (d.admin; as a) {
            <section class="sheet admin" aria-labelledby="kitchen">
              <h2 class="sheet-title" id="kitchen">Whole kitchen · admin <span class="num">{{ a.users }} users · {{ a.recipes }} recipes · {{ a.inventory }} items</span></h2>
              <div class="tallies">
                @for (group of adminGroups(a); track group.title) {
                  <div>
                    <h3>{{ group.title }}</h3>
                    @for (t of group.rows; track t.label) {
                      <p class="bar-row">
                        <span>{{ t.label }}</span>
                        <span class="bar"><i [style.width.%]="(t.count / max(group.rows)) * 100"></i></span>
                        <b class="num">{{ t.count }}</b>
                      </p>
                    }
                  </div>
                }
              </div>
            </section>
          }
        </div>
      }
    </div>
  `,
  styles: `
    .actions { display: flex; gap: var(--s2); flex-wrap: wrap; }
    .tally { display: flex; flex-wrap: wrap; gap: var(--s2) var(--s6); margin-bottom: var(--s7); font: 500 0.8rem var(--mono); letter-spacing: 0.04em; color: var(--on-pass-dim); }
    .tally a { text-decoration: none; }
    .tally a:hover b { text-decoration: underline; }
    .tally b { display: inline-block; margin-right: var(--s1); font: 700 1.5rem/1 var(--sans); font-stretch: 75%; color: var(--on-pass); }
    .tally .late b { color: #ff7a63; }
    .rail-dockets { padding-bottom: var(--s7); }
    .more { color: var(--ink-dim); }
    .rail-empty { margin-top: var(--s5); margin-bottom: var(--s7); }
    .sheets { display: grid; grid-template-columns: 1fr 1fr; gap: var(--s5); align-items: start; }
    .lines { list-style: none; padding: 0; }
    .lines li { display: grid; grid-template-columns: 1fr auto; align-items: baseline; column-gap: var(--s3); padding: var(--s2) 0; border-bottom: 1px dashed var(--paper-line); }
    .lines a { font-weight: 650; text-decoration: none; }
    .lines a:hover { text-decoration: underline; }
    .lines .qty { grid-column: 1; font-size: 0.85rem; color: var(--ink-dim); }
    .lines .status { grid-column: 2; grid-row: 1; }
    .admin { grid-column: 1 / -1; }
    .admin .sheet-title span { font-weight: 500; letter-spacing: 0.02em; text-transform: none; }
    .tallies { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--s6); padding-top: var(--s3); }
    .tallies h3 { font: 700 0.8rem var(--sans); font-stretch: 85%; letter-spacing: 0.06em; text-transform: uppercase; margin-bottom: var(--s2); }
    .bar-row { display: grid; grid-template-columns: 7.5rem 1fr 2ch; align-items: center; gap: var(--s2); font-size: 0.85rem; padding: 3px 0; }
    .bar { height: 8px; background: var(--paper-2); }
    .bar i { display: block; height: 100%; background: var(--ink); }
    .bar-row b { text-align: right; }
    @media (max-width: 900px) { .sheets, .tallies { grid-template-columns: 1fr; } }
  `,
})
export class Pass {
  private api = inject(Api);
  private user = inject(Session).user;
  protected today = new Date();

  protected state = toSignal(
    this.api.dashboard().pipe(
      map((data): State => ({ loading: false, data })),
      catchError((err) => of<State>({ loading: false, error: errorMessage(err) })),
      startWith<State>({ loading: true }),
    ),
    { requireSync: true },
  );

  protected headline = computed(() => {
    const s = this.state();
    if (s.loading || !s.data) return `Morning, ${this.user()?.fullname.split(' ')[0] ?? 'chef'}.`;
    const soon = s.data.expiringSoon.length;
    const best = s.data.suggestions[0];
    const parts = [soon ? `${soon} ${soon === 1 ? 'item needs' : 'items need'} using this week.` : 'Nothing in the pantry is about to turn.'];
    if (best) parts.push(`${best.title} is ${best.score}% stocked.`);
    return parts.join(' ');
  });

  protected amount = amount;
  protected status = (item: { expirationDate: string }) => expiryStatus(daysLeft(item));
  protected max = (rows: Tally[]) => Math.max(1, ...rows.map((r) => r.count));
  protected adminGroups = (a: NonNullable<Dashboard['admin']>) => [
    { title: 'Users by role', rows: a.usersByRole },
    { title: 'Recipes by meal', rows: a.recipesByMealType },
    { title: 'Stock by category', rows: a.inventoryByCategory },
  ];
}
