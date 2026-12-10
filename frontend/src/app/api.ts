// Types and HTTP calls for the Express API. Every path is relative: the dev server proxies /api,
// and in production Express serves this app itself.
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

export type Role = 'admin' | 'chef' | 'manager';

export interface User {
  id: string;
  email: string;
  fullname: string;
  role: Role;
}

export interface Recipe {
  id: string;
  title: string;
  chef: string;
  ingredients: string[];
  instructions: string[];
  mealType: string;
  cuisineType: string;
  prepTime: number;
  difficulty: string;
  servings: number;
  createdAt: string;
}
export type RecipeInput = Omit<Recipe, 'id' | 'createdAt'>;

export interface InventoryItem {
  id: string;
  ingredientName: string;
  quantity: number;
  unit: string;
  category: string;
  location: string;
  cost: number;
  purchaseDate: string;
  expirationDate: string;
}
export type InventoryInput = Omit<InventoryItem, 'id'>;

export interface Options {
  mealTypes: string[];
  cuisines: string[];
  difficulties: string[];
  units: string[];
  categories: string[];
  locations: string[];
}

export interface Suggestion {
  id: string;
  title: string;
  have: number;
  total: number;
  missing: string[];
  score: number;
}

export interface Tally {
  label: string;
  count: number;
}

export interface Dashboard {
  counts: { recipes: number; inventory: number; expired: number; lowStock: number };
  inventoryValue: number;
  expiringSoon: InventoryItem[];
  byLocation: { location: string; items: string[] }[];
  suggestions: Suggestion[];
  admin?: {
    users: number;
    recipes: number;
    inventory: number;
    usersByRole: Tally[];
    recipesByMealType: Tally[];
    inventoryByCategory: Tally[];
  };
}

export interface AuthResponse {
  token: string;
  user: User;
}

@Injectable({ providedIn: 'root' })
export class Api {
  private http = inject(HttpClient);

  login = (email: string, password: string) => this.http.post<AuthResponse>('/api/auth/login', { email, password });
  register = (body: { email: string; password: string; fullname: string; role: Role }) =>
    this.http.post<AuthResponse>('/api/auth/register', body);

  options = () => this.http.get<Options>('/api/options');
  dashboard = () => this.http.get<Dashboard>('/api/dashboard');

  recipes = () => this.http.get<Recipe[]>('/api/recipes');
  recipe = (id: string) => this.http.get<Recipe>(`/api/recipes/${id}`);
  saveRecipe = (body: RecipeInput, id?: string) =>
    id ? this.http.put<Recipe>(`/api/recipes/${id}`, body) : this.http.post<Recipe>('/api/recipes', body);
  deleteRecipe = (id: string) => this.http.delete<void>(`/api/recipes/${id}`);

  inventory = () => this.http.get<InventoryItem[]>('/api/inventory');
  item = (id: string) => this.http.get<InventoryItem>(`/api/inventory/${id}`);
  saveItem = (body: InventoryInput, id?: string) =>
    id ? this.http.put<InventoryItem>(`/api/inventory/${id}`, body) : this.http.post<InventoryItem>('/api/inventory', body);
  deleteItem = (id: string) => this.http.delete<void>(`/api/inventory/${id}`);

  languages = () => this.http.get<Record<string, string>>('/api/translate/languages');
  translate = (texts: string[], target: string) => this.http.post<{ texts: string[] }>('/api/translate', { texts, target });
}

/** The server's `{ message }`, or a sensible fallback when the server never answered. */
export function errorMessage(err: unknown): string {
  if (err instanceof HttpErrorResponse) {
    if (err.status === 0) return 'Cannot reach the server. Is the API running?';
    return err.error?.message ?? `Request failed (${err.status})`;
  }
  return 'Something went wrong';
}

// ── Pantry helpers shared by several pages ──────────────────────────────────

const DAY = 24 * 60 * 60 * 1000;

/** Whole days until the item's use-by date; negative once it has passed. */
export function daysLeft(item: Pick<InventoryItem, 'expirationDate'>, now = Date.now()): number {
  return Math.ceil((new Date(item.expirationDate).getTime() - now) / DAY);
}

export function expiryStatus(days: number): { label: string; tone: 'late' | 'soon' | 'ok' } {
  if (days < 0) return { label: 'Past use-by', tone: 'late' };
  if (days <= 2) return { label: days === 0 ? 'Today' : `${days}d left`, tone: 'late' };
  if (days <= 7) return { label: `${days}d left`, tone: 'soon' };
  return { label: `${days}d left`, tone: 'ok' };
}

const SINGULAR: Record<string, string> = { pieces: 'piece', liters: 'liter', cups: 'cup' };
/** "1 piece", "2 pieces", "200 g". */
export const amount = (item: Pick<InventoryItem, 'quantity' | 'unit'>) =>
  `${item.quantity} ${item.quantity === 1 ? (SINGULAR[item.unit] ?? item.unit) : item.unit}`;

/** Same rule as the server's suggestions: "400g spaghetti" is covered by "Spaghetti". */
export function inStock(ingredient: string, stockNames: string[]): boolean {
  const name = ingredient.toLowerCase();
  return stockNames.some((s) => name.includes(s) || s.includes(name));
}
