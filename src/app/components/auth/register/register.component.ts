import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../services/api.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
})
export class RegisterComponent {
  private router = inject(Router);
  private apiService = inject(ApiService);

  protected regData = {
    name: '',
    email: '',
    role: '',
    password: ''
  };
  protected error = signal('');

  register() {
    this.apiService.register(this.regData).subscribe({
      next: () => this.router.navigate(['/login']),
      error: (err) => {
        console.error('Registration error:', err);
        if (err.error instanceof ProgressEvent) {
          this.error.set('Network error: Cannot connect to server. Please ensure backend is running at http://localhost:5150');
        } else {
          this.error.set(err.error || 'Registration failed');
        }
      }
    });
  }
}
