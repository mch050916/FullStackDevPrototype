/**
 * Application Routes Configuration
 * Defines all routes for CloudKitchen Pro 
 */

import { Routes } from '@angular/router';
import { AuthGuard } from './guards/auth.guard';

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
  
  // Protected routes with header and footer
  {
    path: '',
    loadComponent: () => import('./components/layout/layout').then(m => m.LayoutComponent),
    canActivate: [AuthGuard], // Protect all child routes
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('./components/dashboard/dashboard').then(m => m.DashboardComponent)
      },
      
      // Recipe routes
      {
        path: 'recipes',
        loadComponent: () => import('./components/recipe-list/recipe-list').then(m => m.RecipeListComponent)
      },
      {
        path: 'recipes/add',
        loadComponent: () => import('./components/recipe-create/recipe-create').then(m => m.RecipeCreateComponent)
      },
      {
        path: 'recipes/:id',
        loadComponent: () => import('./components/recipe-detail/recipe-detail').then(m => m.RecipeDetailComponent)
      },
      
      // Inventory routes
      {
        path: 'inventory',
        loadComponent: () => import('./components/inventory-list/inventory-list').then(m => m.InventoryListComponent)
      },
      {
        path: 'inventory/add',
        loadComponent: () => import('./components/inventory-create/inventory-create').then(m => m.InventoryCreateComponent)
      }
    ]
  },
  
  // Not found routes - 404 page
  {
    path: '**',
    loadComponent: () => import('./components/not-found/not-found').then(m => m.NotFoundComponent)
  }
];
