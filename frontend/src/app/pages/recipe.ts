import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { catchError, forkJoin, map, of, startWith, switchMap } from 'rxjs';
import { Api, Recipe, errorMessage, inStock } from '../api';
import { Icon } from '../icon';

type State = { loading: boolean; recipe?: Recipe; stock: string[]; error?: string };

@Component({
  selector: 'app-recipe',
  imports: [RouterLink, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page">
      <a class="back" routerLink="/recipes"><app-icon name="back" />All recipes</a>
      @let s = state();
      @if (s.loading) {
        <p class="loading">Pulling the docket…</p>
      } @else if (!s.recipe) {
        <p class="empty"><strong>This docket isn't on the rail</strong>{{ s.error }} <a routerLink="/recipes">Back to recipes</a></p>
      } @else {
        @let r = s.recipe;
        <article class="ticket">
          <header>
            <h1>{{ r.title }}</h1>
            <p class="by">By {{ r.chef }}</p>
            <dl class="facts">
              <div><dt>Meal</dt><dd>{{ r.mealType }}</dd></div>
              <div><dt>Cuisine</dt><dd>{{ r.cuisineType }}</dd></div>
              <div><dt>Prep</dt><dd class="num">{{ r.prepTime }} min</dd></div>
              <div><dt>Serves</dt><dd class="num">{{ r.servings }}</dd></div>
              <div><dt>Difficulty</dt><dd>{{ r.difficulty }}</dd></div>
              <div><dt>In stock</dt><dd class="num">{{ haveCount() }} of {{ r.ingredients.length }}</dd></div>
            </dl>
            <div class="tools">
              <div class="translate">
                <app-icon name="globe" />
                <label for="lang" class="sr-only">Translate into</label>
                <select id="lang" class="input" [value]="target()" (change)="target.set($any($event.target).value)">
                  <option value="">Original (English)</option>
                  @for (l of languages(); track l[0]) { <option [value]="l[0]">{{ l[1] }}</option> }
                </select>
              </div>
              <a class="btn btn-line" [routerLink]="['/recipes', r.id, 'edit']"><app-icon name="edit" />Edit</a>
              @if (confirming()) {
                <button class="btn btn-danger" type="button" (click)="remove(r.id)" [disabled]="busy()">Yes, spike it</button>
                <button class="btn btn-line" type="button" (click)="confirming.set(false)">Keep</button>
              } @else {
                <button class="btn btn-danger" type="button" (click)="confirming.set(true)"><app-icon name="trash" />Delete</button>
              }
            </div>
            @if (translateNote()) { <p class="note" role="status">{{ translateNote() }}</p> }
          </header>

          <div class="body" [attr.lang]="target() || 'en'">
            <section aria-labelledby="ing">
              <h2 id="ing" class="sheet-title">Ingredients</h2>
              <ul class="ingredients">
                @for (ing of r.ingredients; track $index) {
                  @let have = has(ing, s.stock);
                  <li [class.have]="have"><span class="tick" aria-hidden="true">{{ have ? '✓' : '·' }}</span>{{ shown().ingredients[$index] }}<span class="sr-only">{{ have ? ', in stock' : ', not in stock' }}</span></li>
                }
              </ul>
            </section>
            <section aria-labelledby="method">
              <h2 id="method" class="sheet-title">Method</h2>
              <ol class="steps">
                @for (step of shown().instructions; track $index) { <li>{{ step }}</li> }
              </ol>
            </section>
          </div>
        </article>
      }
    </div>
  `,
  styles: `
    .back { display: inline-flex; align-items: center; gap: var(--s2); color: var(--on-pass-dim); text-decoration: none; margin-bottom: var(--s5); font-weight: 600; }
    .back:hover { color: var(--on-pass); }
    .ticket {
      --tear: 9px;
      max-width: 980px; background: var(--paper); color: var(--ink); color-scheme: light;
      padding: var(--s6) var(--s6) calc(var(--s7) + var(--tear));
      filter: drop-shadow(0 14px 18px rgb(0 0 0 / 0.4));
      -webkit-mask: conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) 50% / calc(2 * var(--tear)) 100%;
      mask: conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) 50% / calc(2 * var(--tear)) 100%;
    }
    h1 { font-size: clamp(2rem, 4vw, 3rem); font-stretch: 72%; text-transform: uppercase; }
    .by { color: var(--ink-dim); margin: var(--s2) 0 var(--s5); }
    .facts { display: flex; flex-wrap: wrap; gap: var(--s6); margin: 0 0 var(--s5); }
    .facts dt { font: 700 0.75rem var(--sans); font-stretch: 85%; letter-spacing: 0.06em; text-transform: uppercase; color: var(--ink-dim); }
    .facts dd { margin: 0; font: 700 1.25rem/1.3 var(--sans); font-stretch: 80%; }
    .tools { display: flex; flex-wrap: wrap; gap: var(--s2); align-items: center; padding: var(--s3) 0; border-block: 1px dashed var(--paper-line); }
    .translate { display: flex; align-items: center; gap: var(--s2); margin-right: auto; color: var(--ink-dim); }
    .translate select { min-width: 210px; }
    .note { margin-top: var(--s3); font-size: 0.9rem; color: var(--ink-dim); }
    .body { display: grid; grid-template-columns: minmax(240px, 2fr) 3fr; gap: var(--s7); margin-top: var(--s6); }
    .ingredients { list-style: none; padding: 0; font: 400 0.85rem/1.5 var(--mono); }
    .ingredients li { display: grid; grid-template-columns: 1.4em 1fr; padding: var(--s2) 0; border-bottom: 1px dashed var(--paper-line); color: var(--ink-dim); }
    .ingredients li.have { color: var(--ink); }
    .ingredients li.have .tick { color: var(--tick); font-weight: 700; }
    .steps { padding: 0; list-style: none; counter-reset: step; }
    .steps li { counter-increment: step; display: grid; grid-template-columns: 2.5rem 1fr; padding: var(--s2) 0 var(--s3); max-width: 65ch; }
    .steps li::before { content: counter(step, decimal-leading-zero); font: 700 0.8rem/1.9 var(--mono); color: var(--fire-ink); }
    @media (max-width: 760px) { .ticket { padding-inline: var(--s4); } .body { grid-template-columns: 1fr; gap: var(--s5); } .translate { width: 100%; } .translate select { flex: 1; min-width: 0; } }
  `,
})
export class RecipePage {
  private api = inject(Api);
  private router = inject(Router);

  id = input.required<string>();

  protected confirming = signal(false);
  protected busy = signal(false);
  protected target = signal('');
  protected translateNote = signal('');
  private translated = signal<{ id: string; lang: string; ingredients: string[]; instructions: string[] } | null>(null);

  protected state = toSignal(
    toObservable(this.id).pipe(
      switchMap((id) =>
        forkJoin([this.api.recipe(id), this.api.inventory()]).pipe(
          map(([recipe, items]): State => ({ loading: false, recipe, stock: items.map((i) => i.ingredientName.toLowerCase()) })),
          catchError((err) => of<State>({ loading: false, stock: [], error: errorMessage(err) })),
          startWith<State>({ loading: true, stock: [] }),
        ),
      ),
    ),
    { initialValue: { loading: true, stock: [] } as State },
  );

  protected languages = toSignal(this.api.languages().pipe(map(Object.entries), catchError(() => of([]))), { initialValue: [] });

  private recipe = computed(() => {
    const s = this.state();
    return s.loading ? undefined : s.recipe;
  });

  protected haveCount = computed(() => {
    const s = this.state();
    return s.loading || !s.recipe ? 0 : s.recipe.ingredients.filter((i) => inStock(i, s.stock)).length;
  });

  /** What's printed: the translation when one is ready for the chosen language, else the original. */
  protected shown = computed(() => {
    const r = this.recipe();
    const t = this.translated();
    if (r && t && t.id === r.id && t.lang === this.target()) return t;
    return { ingredients: r?.ingredients ?? [], instructions: r?.instructions ?? [] };
  });

  constructor() {
    effect((onCleanup) => {
      const lang = this.target();
      const r = this.recipe();
      this.translateNote.set('');
      const t = this.translated();
      if (!lang || !r || (t?.id === r.id && t.lang === lang)) return;
      this.translateNote.set('Translating…');
      const sub = this.api.translate([...r.ingredients, ...r.instructions], lang).subscribe({
        next: ({ texts }) => {
          const n = r.ingredients.length;
          this.translated.set({ id: r.id, lang, ingredients: texts.slice(0, n), instructions: texts.slice(n) });
          this.translateNote.set('');
        },
        error: (err) => this.translateNote.set(`Translation unavailable: ${errorMessage(err)}`),
      });
      onCleanup(() => sub.unsubscribe());
    });
  }

  protected has = inStock;

  protected remove(id: string) {
    this.busy.set(true);
    this.api.deleteRecipe(id).subscribe({
      next: () => this.router.navigate(['/recipes']),
      error: (err) => {
        this.busy.set(false);
        this.confirming.set(false);
        this.translateNote.set(errorMessage(err));
      },
    });
  }
}
