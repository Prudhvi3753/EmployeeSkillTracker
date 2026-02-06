import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService, CourseRegistration } from '../../services/api.service';

@Component({
    selector: 'app-learning-progress',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './learning-progress.component.html',
    styleUrl: './learning-progress.component.css'
})
export class LearningProgressComponent implements OnInit {
    private apiService = inject(ApiService);

    protected registrations = signal<CourseRegistration[]>([]);
    protected isLoading = signal(true);
    protected error = signal<string | null>(null);

    ngOnInit() {
        const user = this.apiService.currentUser();
        if (user) {
            this.loadProgress(user.employeeId);
        } else {
            this.isLoading.set(false);
            this.error.set('Please log in to view your learning progress.');
        }
    }

    private loadProgress(employeeId: number) {
        this.isLoading.set(true);
        this.apiService.getLearningProgress(employeeId).subscribe({
            next: (data) => {
                this.registrations.set(data);
                this.isLoading.set(false);
            },
            error: (err) => {
                console.error('Error fetching progress:', err);
                this.error.set('Failed to load learning progress.');
                this.isLoading.set(false);
            }
        });
    }

    protected getStatusClass(status: string): string {
        return status.toLowerCase().replace(' ', '-');
    }
}
