import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService, Employee, UserSkill } from '../../../services/api.service';
import { FormsModule } from '@angular/forms';

@Component({
    selector: 'app-employee-list',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './employee-list.component.html',
    styleUrl: './employee-list.component.css'
})
export class EmployeeListComponent implements OnInit {
    private apiService = inject(ApiService);

    protected employees = signal<Employee[]>([]);
    protected isLoading = signal(true);
    protected searchTerm = signal('');
    protected selectedEmployee = signal<Employee | null>(null);
    protected employeeSkills = signal<UserSkill[]>([]);
    protected isLoadingProfile = signal(false);

    ngOnInit() {
        this.loadEmployees();
    }

    loadEmployees() {
        this.isLoading.set(true);
        this.apiService.getAdminEmployees().subscribe({
            next: (data) => {
                this.employees.set(data);
                this.isLoading.set(false);
            },
            error: (err) => {
                console.error('Error fetching employees:', err);
                this.isLoading.set(false);
            }
        });
    }

    toggleStatus(employee: Employee) {
        this.apiService.toggleEmployeeStatus(employee.employeeId).subscribe({
            next: (res) => {
                this.employees.update(prev =>
                    prev.map(e => e.employeeId === employee.employeeId ? { ...e, isActive: res.isActive } : e)
                );
            },
            error: (err) => console.error('Error toggling status:', err)
        });
    }

    viewProfile(employee: Employee) {
        this.selectedEmployee.set(employee);
        this.isLoadingProfile.set(true);
        this.employeeSkills.set([]);

        this.apiService.getUserSkills(employee.employeeId).subscribe({
            next: (skills) => {
                this.employeeSkills.set(skills);
                this.isLoadingProfile.set(false);
            },
            error: (err) => {
                console.error('Error loading profile skills:', err);
                this.isLoadingProfile.set(false);
            }
        });
    }

    closeProfile() {
        this.selectedEmployee.set(null);
    }

    get filteredEmployees() {
        const term = this.searchTerm().toLowerCase();
        return this.employees().filter(e =>
            e.name.toLowerCase().includes(term) ||
            e.email.toLowerCase().includes(term) ||
            e.role.toLowerCase().includes(term) ||
            e.department?.toLowerCase().includes(term)
        );
    }
}
