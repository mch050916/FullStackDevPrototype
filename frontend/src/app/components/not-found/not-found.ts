/**
 * Not Found Component (Placeholder for now)
 */

import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="container mt-5">
      <div class="row justify-content-center">
        <div class="col-md-6">
          <div class="alert alert-warning text-center">
            <h4>404 - Page Not Found</h4>
            <p>This component will be implemented in Task 6: Angular Routing and Navigation Guards</p>
            <p>Student ID: 33413126</p>
          </div>
        </div>
      </div>
    </div>
  `
})
export class NotFoundComponent {
  // Placeholder 
}
