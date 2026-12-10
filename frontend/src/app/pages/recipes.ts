import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, forkJoin, map, of, startWith } from 'rxjs';
import { Api, InventoryItem, Recipe, errorMessage, inStock } from '../api';
import { Docket } from '../docket';
import { Icon } from '../icon';

type State = { loading: boolean; recipes: Recipe[]; stock: string[]; error?: string };
const MEALS = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];
const SHOWN_INGREDIENTS = 6;

@Component({
  selector: 'app-recipes',
  imports: [RouterLink, Docket, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page">
      <div class="page-head">
        <div>
          <h1>Recipes</h1>
          <p>Every recipe on one rail, breakfast to snacks. Ticks show what's already in your pantry.</p>
        </div>
        <a class="btn btn-fire" routerLink="/recipes/new"><app-icon name="plus" />New recipe</a>
      </div>

      <div class="filters" role="search">
        <label class="search">
          <app-icon name="search" />
          <span class="sr-only">Search recipes</span>
          <input type="search" placeholder="Search title, chef or ingredient" [value]="query()" (input)="query.set($any($event.target).value)" />
        </label>
        <div class="chips" role="group" aria-label="Meal">
          @for (m of ['All'].concat(meals); track m) {
            <button type="button" [attr.aria-pressed]="meal() === m" (click)="meal.set(m)">{{ m }}</button>
          }
        </div>
      </div>

      @let s = state();
      @if (s.loading) {
        <p class="loading">Printing dockets…</p>
      } @else if (s.error) {
        <p class="empty"><strong>Couldn't load recipes</strong>{{ s.error }}</p>
      } @else if (!s.recipes.length) {
        <p class="empty"><strong>No recipes yet</strong><a routerLink="/recipes/new">Write your first docket</a> and it will hang here.</p>
      } @else if (!visible().length) {
        <p class="empty"><strong>No matches</strong>Nothing matches “{{ query() }}”. <button type="button" class="reset" (click)="query.set(''); meal.set('All')">Clear filters</button></p>
      } @else {
        <div class="rail"></div>
        <div class="rail-dockets">
          @for (r of visible(); track r.id; let i = $index) {
            <app-docket [link]="['/recipes', r.id]" [title]="r.title" [index]="i"
              [metaLeft]="r.mealType" [metaRight]="r.prepTime + ' min'">
              <ul>
                @for (ing of r.ingredients.slice(0, shown); track $index) {
                  <li [class.have]="has(ing, s.stock)" [class.miss]="!has(ing, s.stock)">{{ ing }}</li>
                }
              </ul>
              @if (r.ingredients.length > shown) { <p class="more">+{{ r.ingredients.length - shown }} more</p> }
              @let pct = coverage(r, s.stock);
              <span class="stamp" [class.ok]="pct === 100" [class.dim]="pct === 0">{{ pct === 100 ? 'Ready' : pct + '% stocked' }}</span>
            </app-docket>
          }
        </div>
      }
    </div>
  `,
  styles: `
    .filters { display: flex; flex-wrap: wrap; gap: var(--s4); align-items: center; margin-bottom: var(--s7); }
    .search { flex: 1 1 280px; max-width: 420px; display: flex; align-items: center; gap: var(--s2); padding: 0 var(--s3); min-height: 42px; border: 1px solid var(--pass-line); border-radius: var(--radius); background: var(--pass-deep); color: var(--on-pass-dim); }
    .search:focus-within { border-color: var(--steel); }
    .search input { flex: 1; border: 0; background: none; outline: none; color: var(--on-pass); min-width: 0; }
    .search input::placeholder { color: var(--on-pass-dim); }
    .chips { display: flex; flex-wrap: wrap; gap: var(--s1); }
    .chips button { min-height: 36px; padding: 0 var(--s3); border: 1px solid var(--pass-line); border-radius: var(--radius); background: none; cursor: pointer; color: var(--on-pass-dim); font-weight: 600; }
    .chips button:hover { color: var(--on-pass); border-color: var(--steel-lo); }
    .chips button[aria-pressed='true'] { background: var(--on-pass); color: var(--pass); border-color: var(--on-pass); }
    .more { color: var(--ink-dim); }
    .reset { background: none; border: 0; color: var(--on-pass); text-decoration: underline; cursor: pointer; padding: 0; }
  `,
})
export class Recipes {
  private api = inject(Api);
  protected meals = MEALS;
  protected shown = SHOWN_INGREDIENTS;
  protected query = signal('');
  protected meal = signal('All');

  protected state = toSignal(
    forkJoin([this.api.recipes(), this.api.inventory()]).pipe(
      map(([recipes, items]): State => ({ loading: false, recipes, stock: names(items) })),
      catchError((err) => of<State>({ loading: false, recipes: [], stock: [], error: errorMessage(err) })),
      startWith<State>({ loading: true, recipes: [], stock: [] }),
    ),
    { requireSync: true },
  );

  /** Matching recipes in meal order (breakfast first), newest first within a meal. */
  protected visible = computed(() => {
    const s = this.state();
    const q = this.query().trim().toLowerCase();
    return s.recipes
      .filter((r) => this.meal() === 'All' || r.mealType === this.meal())
      .filter((r) => !q || [r.title, r.chef, ...r.ingredients].some((text) => text.toLowerCase().includes(q)))
      .sort((a, b) => MEALS.indexOf(a.mealType) - MEALS.indexOf(b.mealType));
  });

  protected has = inStock;
  protected coverage = (r: Recipe, stock: string[]) =>
    Math.round((r.ingredients.filter((i) => inStock(i, stock)).length / r.ingredients.length) * 100);
}

const names = (items: InventoryItem[]) => items.map((i) => i.ingredientName.toLowerCase());
