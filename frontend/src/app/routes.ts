import { Routes } from '@angular/router';
import { signedIn, signedOut } from './session';

export const routes: Routes = [
  { path: 'login', canActivate: [signedOut], title: 'Sign in · CloudKitchen Pro', loadComponent: () => import('./pages/login').then((m) => m.Login) },
  {
    path: '',
    canActivate: [signedIn],
    loadComponent: () => import('./shell').then((m) => m.Shell),
    children: [
      { path: '', title: 'The pass · CloudKitchen Pro', loadComponent: () => import('./pages/pass').then((m) => m.Pass) },
      { path: 'recipes', title: 'Recipes · CloudKitchen Pro', loadComponent: () => import('./pages/recipes').then((m) => m.Recipes) },
      { path: 'recipes/new', title: 'New recipe · CloudKitchen Pro', loadComponent: () => import('./pages/recipe-form').then((m) => m.RecipeForm) },
      { path: 'recipes/:id', title: 'Recipe · CloudKitchen Pro', loadComponent: () => import('./pages/recipe').then((m) => m.RecipePage) },
      { path: 'recipes/:id/edit', title: 'Edit recipe · CloudKitchen Pro', loadComponent: () => import('./pages/recipe-form').then((m) => m.RecipeForm) },
      { path: 'pantry', title: 'Prep list · CloudKitchen Pro', loadComponent: () => import('./pages/pantry').then((m) => m.Pantry) },
      { path: 'pantry/new', title: 'Add to pantry · CloudKitchen Pro', loadComponent: () => import('./pages/pantry-form').then((m) => m.PantryForm) },
      { path: 'pantry/:id/edit', title: 'Edit item · CloudKitchen Pro', loadComponent: () => import('./pages/pantry-form').then((m) => m.PantryForm) },
      { path: '**', title: 'Not found · CloudKitchen Pro', loadComponent: () => import('./pages/not-found').then((m) => m.NotFound) },
    ],
  },
];
