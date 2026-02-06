import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService, UserSkill } from '../../../services/api.service';

@Component({
    selector: 'app-skill-management',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './skill-management.component.html',
    styleUrl: './skill-management.component.css'
})
export class SkillManagementComponent implements OnInit {
    private apiService = inject(ApiService);
    protected allEmployeeSkills = signal<UserSkill[]>([]);
    protected isLoading = signal(true);

    ngOnInit(): void {
        this.loadAllSkills();
    }

    private loadAllSkills(): void {
        this.isLoading.set(true);
        this.apiService.getAllUserSkills().subscribe({
            next: (data) => {
                console.log('Loaded all employee skills:', data);
                this.allEmployeeSkills.set(data);
                this.isLoading.set(false);
            },
            error: (err) => {
                console.error('Error loading all employee skills:', err);
                this.isLoading.set(false);
            }
        });
    }
}
