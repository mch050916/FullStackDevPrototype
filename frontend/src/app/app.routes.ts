/**
 * Application Routes Configuration
 * Defines all routes for CloudKitchen Pro 
 */

import { Routes } from '@angular/router';

export const routes: Routes = [
  // Default route - redirect to login when accessing root path
  {
    path: '',
    redirectTo: '/login',
    pathMatch: 'full' // Only redirect if the entire URL matches
  },
  
  // Authentication routes - accessible without authentication
  {
    path: 'login',
    // Lazy loading: component is only loaded when route is accessed
    loadComponent: () => import('./components/login/login').then(m => m.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () => import('./components/register/register').then(m => m.RegisterComponent)
  },
  {
    path: 'logout',
    loadComponent: () => import('./components/logout/logout').then(m => m.LogoutComponent)
  },
  
  // Protected routes 
  {
    path: 'dashboard',
    loadComponent: () => import('./components/dashboard/dashboard').then(m => m.DashboardComponent)
  },
  {
    path: 'recipes',
    loadComponent: () => import('./components/recipes/recipes').then(m => m.RecipesComponent)
  },
  {
    path: 'inventory',
    loadComponent: () => import('./components/inventory/inventory').then(m => m.InventoryComponent)
  },
  
  // Not found routes - 404 page (catches all unmatched routes)
  {
    path: '**',
    loadComponent: () => import('./components/not-found/not-found').then(m => m.NotFoundComponent)
  }
];
