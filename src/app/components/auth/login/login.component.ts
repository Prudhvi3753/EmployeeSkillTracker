import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../services/api.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  private router = inject(Router);
  private apiService = inject(ApiService);

  protected loginData = { email: '', password: '' };
  protected error = signal('');

  login() {
    this.apiService.login(this.loginData).subscribe({
      next: (user) => {
        this.apiService.setCurrentUser(user);
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        console.error('Login error:', err);
        if (err.error instanceof ProgressEvent) {
          this.error.set('Network error: Cannot connect to server. Please ensure backend is running.');
        } else {
          this.error.set(err.error || 'Login failed');
        }
      }
    });
  }
}
