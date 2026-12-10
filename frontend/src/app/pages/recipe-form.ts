import { ChangeDetectionStrategy, Component, OnInit, inject, input, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormArray, FormControl, NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Api, Options, RecipeInput, errorMessage } from '../api';
import { Icon } from '../icon';

const MAX_INGREDIENTS = 20;
const MAX_STEPS = 15;

@Component({
  selector: 'app-recipe-form',
  imports: [ReactiveFormsModule, RouterLink, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page">
      <a class="back" [routerLink]="id() ? ['/recipes', id()] : '/recipes'"><app-icon name="back" />{{ id() ? 'Back to recipe' : 'All recipes' }}</a>

      <form class="sheet pad" [formGroup]="form" (ngSubmit)="save()" novalidate>
        <h1 class="sheet-title">{{ id() ? 'Edit docket' : 'New docket' }}</h1>
        @if (loadError()) { <p class="alert" role="alert">{{ loadError() }}</p> }

        <div class="grid">
          <label class="field wide"><span>Title</span>
            <input class="input" formControlName="title" placeholder="Chicken stir fry" />
            @if (invalid('title')) { <small class="error-text">Give it a title of at least 3 characters.</small> }
          </label>
          <label class="field"><span>Chef</span>
            <input class="input" formControlName="chef" />
            @if (invalid('chef')) { <small class="error-text">Who wrote it? At least 2 characters.</small> }
          </label>
          <label class="field"><span>Meal</span>
            <select class="input" formControlName="mealType">@for (o of opts()?.mealTypes; track o) { <option [value]="o">{{ o }}</option> }</select>
          </label>
          <label class="field"><span>Cuisine</span>
            <select class="input" formControlName="cuisineType">@for (o of opts()?.cuisines; track o) { <option [value]="o">{{ o }}</option> }</select>
          </label>
          <label class="field"><span>Difficulty</span>
            <select class="input" formControlName="difficulty">@for (o of opts()?.difficulties; track o) { <option [value]="o">{{ o }}</option> }</select>
          </label>
          <label class="field"><span>Prep time (min)</span>
            <input class="input num" type="number" min="1" max="480" formControlName="prepTime" />
            @if (invalid('prepTime')) { <small class="error-text">Between 1 and 480 minutes.</small> }
          </label>
          <label class="field"><span>Serves</span>
            <input class="input num" type="number" min="1" max="20" formControlName="servings" />
            @if (invalid('servings')) { <small class="error-text">Between 1 and 20.</small> }
          </label>
        </div>

        <div class="lists">
          @for (list of lists; track list.key) {
            <fieldset>
              <legend class="field"><span>{{ list.label }} <span class="num">({{ list.array.length }}/{{ list.max }})</span></span></legend>
              <ol>
                @for (ctrl of list.array.controls; track ctrl; let i = $index) {
                  <li>
                    <span class="n num" aria-hidden="true">{{ i + 1 }}</span>
                    <input class="input" [formControl]="ctrl" [attr.aria-label]="list.item + ' ' + (i + 1)" [placeholder]="list.placeholder" />
                    <button type="button" class="icon-btn" (click)="list.array.removeAt(i)" [disabled]="list.array.length === 1"
                      [attr.aria-label]="'Remove ' + list.item.toLowerCase() + ' ' + (i + 1)"><app-icon name="x" /></button>
                  </li>
                }
              </ol>
              <button type="button" class="btn btn-line" (click)="add(list.array)" [disabled]="list.array.length >= list.max">
                <app-icon name="plus" />Add {{ list.item.toLowerCase() }}
              </button>
            </fieldset>
          }
        </div>

        @if (error()) { <p class="alert" role="alert">{{ error() }}</p> }
        <div class="actions">
          <button class="btn btn-fire" type="submit" [disabled]="busy()">{{ busy() ? 'Saving…' : id() ? 'Save changes' : 'Hang it on the rail' }}</button>
          <a class="btn btn-line" [routerLink]="id() ? ['/recipes', id()] : '/recipes'">Cancel</a>
        </div>
      </form>
    </div>
  `,
  styles: `
    .back { display: inline-flex; align-items: center; gap: var(--s2); color: var(--on-pass-dim); text-decoration: none; margin-bottom: var(--s5); font-weight: 600; }
    .back:hover { color: var(--on-pass); }
    .pad { max-width: 980px; padding: var(--s6); display: grid; gap: var(--s6); }
    h1.sheet-title { font-size: 0.9rem; }
    .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--s4); }
    .wide { grid-column: span 2; }
    .lists { display: grid; grid-template-columns: 1fr 1fr; gap: var(--s6); }
    fieldset { border: 0; padding: 0; margin: 0; display: grid; gap: var(--s3); align-content: start; }
    legend { padding: 0; margin-bottom: var(--s2); }
    ol { list-style: none; padding: 0; display: grid; gap: var(--s2); }
    li { display: grid; grid-template-columns: 1.5rem 1fr 40px; align-items: center; gap: var(--s2); }
    .n { font: 600 0.75rem var(--mono); color: var(--ink-dim); text-align: right; }
    .icon-btn { width: 40px; height: 40px; display: grid; place-items: center; border: 1px solid var(--paper-line); background: none; border-radius: var(--radius); cursor: pointer; color: var(--ink-dim); }
    .icon-btn:hover:not(:disabled) { color: var(--fire-ink); border-color: var(--fire-ink); }
    .icon-btn:disabled { opacity: 0.35; cursor: not-allowed; }
    fieldset > .btn { justify-self: start; }
    .actions { display: flex; gap: var(--s2); padding-top: var(--s4); border-top: 2px solid var(--ink); }
    @media (max-width: 760px) { .pad { padding: var(--s4); } .grid, .lists { grid-template-columns: 1fr; } .wide { grid-column: auto; } }
  `,
})
export class RecipeForm implements OnInit {
  private api = inject(Api);
  private router = inject(Router);
  private fb = inject(NonNullableFormBuilder);

  id = input<string>();

  protected opts = toSignal(this.api.options());
  protected busy = signal(false);
  protected error = signal('');
  protected loadError = signal('');

  protected form = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
    chef: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
    mealType: ['Dinner'],
    cuisineType: ['Other'],
    difficulty: ['Easy'],
    prepTime: [20, [Validators.required, Validators.min(1), Validators.max(480)]],
    servings: [2, [Validators.required, Validators.min(1), Validators.max(20)]],
    ingredients: this.fb.array([this.line()]),
    instructions: this.fb.array([this.line()]),
  });

  protected lists = [
    { key: 'ingredients', label: 'Ingredients', item: 'Ingredient', placeholder: '200g spaghetti', max: MAX_INGREDIENTS, array: this.form.controls.ingredients },
    { key: 'instructions', label: 'Method', item: 'Step', placeholder: 'Boil salted water', max: MAX_STEPS, array: this.form.controls.instructions },
  ];

  ngOnInit() {
    const id = this.id();
    if (!id) return;
    this.api.recipe(id).subscribe({
      next: (r) => {
        this.setLines(this.form.controls.ingredients, r.ingredients);
        this.setLines(this.form.controls.instructions, r.instructions);
        this.form.patchValue(r);
      },
      error: (err) => this.loadError.set(errorMessage(err)),
    });
  }

  private line(value = '') {
    return this.fb.control(value);
  }

  private setLines(array: FormArray<FormControl<string>>, values: string[]) {
    array.clear();
    values.forEach((v) => array.push(this.line(v)));
  }

  protected add(array: FormArray<FormControl<string>>) {
    array.push(this.line());
  }

  protected invalid(name: keyof typeof this.form.controls) {
    const c = this.form.controls[name];
    return c.invalid && c.touched;
  }

  protected save() {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    const value = this.form.getRawValue();
    const body: RecipeInput = {
      ...value,
      ingredients: value.ingredients.map((s) => s.trim()).filter(Boolean),
      instructions: value.instructions.map((s) => s.trim()).filter(Boolean),
    };
    this.busy.set(true);
    this.error.set('');
    this.api.saveRecipe(body, this.id()).subscribe({
      next: (r) => this.router.navigate(['/recipes', r.id]),
      error: (err) => {
        this.error.set(errorMessage(err));
        this.busy.set(false);
      },
    });
  }
}
