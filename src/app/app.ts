import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { ApiService } from './services/api.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class App {
  router = inject(Router);
  apiService = inject(ApiService);

  showUserMenu = false;

  get isAuthPage(): boolean {
    return this.router.url === '/login' || this.router.url === '/register';
  }

  toggleUserMenu() {
    this.showUserMenu = !this.showUserMenu;
  }

  logout() {
    this.showUserMenu = false;
    this.apiService.logout();
    this.router.navigate(['/login']);
  }

  get isAdmin(): boolean {
    const role = this.apiService.currentUser()?.role;
    return role?.toLowerCase() === 'admin';
  }
}
// Force rebuild
