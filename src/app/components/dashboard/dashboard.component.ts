import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService, Employee } from '../../services/api.service';
import { EmployeeDashboardComponent } from './employee-dashboard/employee-dashboard.component';
import { AdminDashboardComponent } from './admin-dashboard/admin-dashboard.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, EmployeeDashboardComponent, AdminDashboardComponent],
  template: `
    @if (currentUser()?.role === 'Admin' || currentUser()?.role === 'admin') {
      <app-admin-dashboard></app-admin-dashboard>
    } @else {
      <app-employee-dashboard></app-employee-dashboard>
    }
  `
})
export class DashboardComponent implements OnInit {
  private apiService = inject(ApiService);
  protected currentUser = signal<Employee | null>(null);

  ngOnInit() {
    this.currentUser.set(this.apiService.currentUser());
  }
}
