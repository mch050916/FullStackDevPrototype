import { ChangeDetectionStrategy, Component, OnInit, inject, input, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Api, errorMessage } from '../api';
import { Icon } from '../icon';

/** YYYY-MM-DD in the browser's own time zone (toISOString would give the UTC day). */
const isoDay = (d: Date | string) => {
  const x = new Date(d);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
};
const inDays = (n: number) => isoDay(new Date(Date.now() + n * 24 * 60 * 60 * 1000));

@Component({
  selector: 'app-pantry-form',
  imports: [ReactiveFormsModule, RouterLink, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page">
      <a class="back" routerLink="/pantry"><app-icon name="back" />Prep list</a>

      <form class="sheet pad" [formGroup]="form" (ngSubmit)="save()" novalidate>
        <h1 class="sheet-title">{{ id() ? 'Edit pantry item' : 'Add to pantry' }}</h1>
        @if (loadError()) { <p class="alert" role="alert">{{ loadError() }}</p> }

        <div class="grid">
          <label class="field wide"><span>Ingredient</span>
            <input class="input" formControlName="ingredientName" placeholder="Spaghetti" />
            @if (invalid('ingredientName')) { <small class="error-text">2 to 50 letters, spaces or hyphens.</small> }
          </label>
          <label class="field"><span>Quantity</span>
            <input class="input num" type="number" step="any" min="0.01" formControlName="quantity" />
            @if (invalid('quantity')) { <small class="error-text">More than 0, up to 9999.</small> }
          </label>
          <label class="field"><span>Unit</span>
            <select class="input" formControlName="unit">@for (o of opts()?.units; track o) { <option [value]="o">{{ o }}</option> }</select>
          </label>
          <label class="field"><span>Category</span>
            <select class="input" formControlName="category">@for (o of opts()?.categories; track o) { <option [value]="o">{{ o }}</option> }</select>
          </label>
          <label class="field"><span>Where it lives</span>
            <select class="input" formControlName="location">@for (o of opts()?.locations; track o) { <option [value]="o">{{ o }}</option> }</select>
          </label>
          <label class="field"><span>Price paid ($)</span>
            <input class="input num" type="number" step="0.01" min="0" formControlName="cost" />
            @if (invalid('cost')) { <small class="error-text">Between 0 and 999.99.</small> }
          </label>
          <label class="field"><span>Bought</span>
            <input class="input num" type="date" [max]="today" formControlName="purchaseDate" />
          </label>
          <label class="field"><span>Use by</span>
            <input class="input num" type="date" [min]="form.controls.purchaseDate.value" formControlName="expirationDate" />
          </label>
        </div>

        @if (error()) { <p class="alert" role="alert">{{ error() }}</p> }
        <div class="actions">
          <button class="btn btn-fire" type="submit" [disabled]="busy()">{{ busy() ? 'Saving…' : id() ? 'Save changes' : 'Add to shelf' }}</button>
          <a class="btn btn-line" routerLink="/pantry">Cancel</a>
        </div>
      </form>
    </div>
  `,
  styles: `
    .back { display: inline-flex; align-items: center; gap: var(--s2); color: var(--on-pass-dim); text-decoration: none; margin-bottom: var(--s5); font-weight: 600; }
    .back:hover { color: var(--on-pass); }
    .pad { max-width: 760px; padding: var(--s6); display: grid; gap: var(--s6); }
    h1.sheet-title { font-size: 0.9rem; }
    .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--s4); }
    .wide { grid-column: span 2; }
    .actions { display: flex; gap: var(--s2); padding-top: var(--s4); border-top: 2px solid var(--ink); }
    @media (max-width: 640px) { .pad { padding: var(--s4); } .grid { grid-template-columns: 1fr 1fr; } }
  `,
})
export class PantryForm implements OnInit {
  private api = inject(Api);
  private router = inject(Router);
  private fb = inject(NonNullableFormBuilder);

  id = input<string>();

  protected today = isoDay(new Date());
  protected opts = toSignal(this.api.options());
  protected busy = signal(false);
  protected error = signal('');
  protected loadError = signal('');

  protected form = this.fb.group({
    ingredientName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50), Validators.pattern(/^[\p{L}\s-]+$/u)]],
    quantity: [1, [Validators.required, Validators.min(0.01), Validators.max(9999)]],
    unit: ['pieces'],
    category: ['Other'],
    location: ['Pantry'],
    cost: [0, [Validators.required, Validators.min(0), Validators.max(999.99)]],
    purchaseDate: [this.today, Validators.required],
    expirationDate: [inDays(7), Validators.required],
  });

  ngOnInit() {
    const id = this.id();
    if (!id) return;
    this.api.item(id).subscribe({
      next: (item) =>
        this.form.patchValue({ ...item, purchaseDate: isoDay(item.purchaseDate), expirationDate: isoDay(item.expirationDate) }),
      error: (err) => this.loadError.set(errorMessage(err)),
    });
  }

  protected invalid(name: keyof typeof this.form.controls) {
    const c = this.form.controls[name];
    return c.invalid && c.touched;
  }

  protected save() {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    this.busy.set(true);
    this.error.set('');
    this.api.saveItem(this.form.getRawValue(), this.id()).subscribe({
      next: () => this.router.navigate(['/pantry']),
      error: (err) => {
        // The server checks the dates against each other and against today.
        this.error.set(errorMessage(err));
        this.busy.set(false);
      },
    });
  }
}
