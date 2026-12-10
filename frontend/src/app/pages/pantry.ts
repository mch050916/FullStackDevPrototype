import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, map, of, startWith } from 'rxjs';
import { Api, InventoryItem, amount, daysLeft, errorMessage, expiryStatus } from '../api';
import { Icon } from '../icon';

type Row = InventoryItem & { days: number; st: ReturnType<typeof expiryStatus> };
type State = { loading: boolean; rows: Row[]; error?: string };
type Show = 'all' | 'late' | 'soon';

@Component({
  selector: 'app-pantry',
  imports: [RouterLink, Icon, CurrencyPipe, DatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page">
      <div class="page-head">
        <div>
          <h1>Prep list</h1>
          <p>Everything in the kitchen, soonest use-by first.</p>
        </div>
        <a class="btn btn-fire" routerLink="/pantry/new"><app-icon name="plus" />Add to pantry</a>
      </div>

      <section class="sheet">
        <div class="sheet-title">
          <span>Stock · {{ visible().length }} {{ visible().length === 1 ? 'item' : 'items' }}</span>
          <span class="num">{{ value() | currency: 'AUD' : 'symbol-narrow' }}</span>
        </div>
        <div class="filters">
          <label class="field"><span>Search</span>
            <input class="input" type="search" placeholder="Item name" [value]="query()" (input)="query.set($any($event.target).value)" />
          </label>
          <label class="field"><span>Where</span>
            <select class="input" [value]="where()" (change)="where.set($any($event.target).value)">
              <option value="">Everywhere</option>
              @for (l of locations(); track l) { <option [value]="l">{{ l }}</option> }
            </select>
          </label>
          <div class="field"><span id="show-label">Show</span>
            <div class="seg" role="group" aria-labelledby="show-label">
              @for (o of showOptions; track o.value) {
                <button type="button" [attr.aria-pressed]="filter() === o.value" (click)="filter.set(o.value)">{{ o.label }}</button>
              }
            </div>
          </div>
        </div>

        @let s = state();
        @if (s.loading) {
          <p class="loading ink">Reading the shelves…</p>
        } @else if (s.error) {
          <p class="empty"><strong>Couldn't load the pantry</strong>{{ s.error }}</p>
        } @else if (!s.rows.length) {
          <p class="empty"><strong>The shelves are bare</strong><a routerLink="/pantry/new">Add your first item</a> to start tracking use-by dates.</p>
        } @else if (!visible().length) {
          <p class="empty"><strong>Nothing matches</strong>Try another filter.</p>
        } @else {
          <table>
            <thead>
              <tr><th scope="col">Item</th><th scope="col">Qty</th><th scope="col">Where</th><th scope="col">Cost</th><th scope="col">Use by</th><th scope="col"><span class="sr-only">Actions</span></th></tr>
            </thead>
            <tbody>
              @for (row of visible(); track row.id) {
                <tr [class.gone]="row.days < 0">
                  <th scope="row"><span class="name">{{ row.ingredientName }}</span><small>{{ row.category }}</small></th>
                  <td class="num">{{ amount(row) }}</td>
                  <td>{{ row.location }}</td>
                  <td class="num">{{ row.cost | currency: 'AUD' : 'symbol-narrow' }}</td>
                  <td><span class="status {{ row.st.tone }}">{{ row.st.label }}</span><small class="num">{{ row.expirationDate | date: 'd MMM y' }}</small></td>
                  <td><div class="row-actions">
                    @if (confirming() === row.id) {
                      <button class="btn btn-danger" type="button" (click)="remove(row.id)">Remove</button>
                      <button class="btn btn-line" type="button" (click)="confirming.set(null)">Keep</button>
                    } @else {
                      <a class="btn btn-line" [routerLink]="['/pantry', row.id, 'edit']" [attr.aria-label]="'Edit ' + row.ingredientName"><app-icon name="edit" /></a>
                      <button class="btn btn-line" type="button" (click)="confirming.set(row.id)" [attr.aria-label]="'Remove ' + row.ingredientName"><app-icon name="trash" /></button>
                    }
                  </div></td>
                </tr>
              }
            </tbody>
          </table>
        }
        @if (error()) { <p class="alert" role="alert">{{ error() }}</p> }
      </section>
    </div>
  `,
  styles: `
    .filters { display: grid; grid-template-columns: 2fr 1fr auto; gap: var(--s4); align-items: end; padding: var(--s3) 0 var(--s5); }
    .seg { display: flex; border: 1px solid var(--paper-line); border-radius: var(--radius); }
    .seg button { min-height: 40px; padding: 0 var(--s3); border: 0; background: none; cursor: pointer; font-weight: 600; color: var(--ink-dim); }
    .seg button + button { border-left: 1px solid var(--paper-line); }
    .seg button[aria-pressed='true'] { background: var(--ink); color: var(--paper); }
    .ink { color: var(--ink-dim); }
    table { width: 100%; border-collapse: collapse; }
    thead th { text-align: left; font: 700 0.75rem var(--sans); font-stretch: 85%; letter-spacing: 0.06em; text-transform: uppercase; color: var(--ink-dim); padding: var(--s2) var(--s3); border-bottom: 2px solid var(--ink); }
    td, tbody th { padding: var(--s3); border-bottom: 1px dashed var(--paper-line); text-align: left; vertical-align: middle; font-weight: 400; }
    tbody th .name { display: block; font-weight: 650; }
    small { display: block; font-size: 0.78rem; color: var(--ink-dim); margin-top: 2px; }
    tr.gone .name { text-decoration: line-through; text-decoration-color: var(--fire-ink); }
    tbody tr:hover { background: var(--paper-2); }
    .row-actions { display: flex; gap: var(--s1); justify-content: flex-end; }
    .row-actions .btn { padding: 0 var(--s3); }
    .alert { margin-top: var(--s4); }
    @media (max-width: 760px) {
      .filters { grid-template-columns: 1fr; }
      thead { display: none; }
      tr { display: grid; grid-template-columns: auto auto 1fr; gap: var(--s1) var(--s4); padding: var(--s3) 0; border-bottom: 1px dashed var(--paper-line); }
      td, tbody th { padding: 0; border: 0; }
      tbody th { grid-column: 1 / 3; grid-row: 1; }
      td:nth-of-type(4) { grid-column: 3; grid-row: 1; text-align: right; }
      td:nth-of-type(1), td:nth-of-type(2) { grid-row: 2; color: var(--ink-dim); }
      td:nth-of-type(3) { grid-row: 2; grid-column: 3; text-align: right; }
      td:nth-of-type(5) { grid-column: 1 / -1; }
      .row-actions { justify-content: flex-start; padding-top: var(--s2); }
    }
  `,
})
export class Pantry {
  private api = inject(Api);

  /** ?show=late from the pass's "past use-by" link */
  show = input<Show>();

  protected showOptions: { value: Show; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'soon', label: 'Use this week' },
    { value: 'late', label: 'Past use-by' },
  ];
  /** ?where=Fridge from the pass's stock-by-location sheet */
  whereParam = input<string>('', { alias: 'where' });

  protected amount = amount;
  protected query = signal('');
  protected where = linkedSignal(() => this.whereParam() ?? '');
  protected filter = linkedSignal<Show>(() => (['late', 'soon'].includes(this.show() ?? '') ? this.show()! : 'all'));
  protected confirming = signal<string | null>(null);
  protected error = signal('');
  private removed = signal(new Set<string>());

  protected state = toSignal(
    this.api.inventory().pipe(
      map((items): State => ({
        loading: false,
        rows: items.map((item) => {
          const days = daysLeft(item);
          return { ...item, days, st: expiryStatus(days) };
        }),
      })),
      catchError((err) => of<State>({ loading: false, rows: [], error: errorMessage(err) })),
      startWith<State>({ loading: true, rows: [] }),
    ),
    { requireSync: true },
  );

  private rows = computed(() => {
    const s = this.state();
    return s.loading ? [] : s.rows.filter((r) => !this.removed().has(r.id));
  });

  protected locations = computed(() => [...new Set(this.rows().map((r) => r.location))].sort());

  protected visible = computed(() => {
    const q = this.query().trim().toLowerCase();
    const f = this.filter();
    return this.rows().filter(
      (r) =>
        (!q || r.ingredientName.toLowerCase().includes(q)) &&
        (!this.where() || r.location === this.where()) &&
        (f === 'all' || (f === 'late' ? r.days < 0 : r.days >= 0 && r.days <= 7)),
    );
  });

  protected value = computed(() => this.visible().reduce((sum, r) => sum + r.cost, 0));

  protected remove(id: string) {
    this.error.set('');
    this.api.deleteItem(id).subscribe({
      next: () => {
        this.removed.update((s) => new Set(s).add(id));
        this.confirming.set(null);
      },
      error: (err) => this.error.set(errorMessage(err)),
    });
  }
}
