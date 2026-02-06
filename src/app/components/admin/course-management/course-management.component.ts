import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService, Course } from '../../../services/api.service';

@Component({
    selector: 'app-course-management',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './course-management.component.html',
    styleUrl: './course-management.component.css'
})
export class CourseManagementComponent implements OnInit {
    private apiService = inject(ApiService);

    courses = signal<Course[]>([]);
    isLoading = signal<boolean>(false);
    showModal = signal<boolean>(false);
    editingCourse = signal<Course | null>(null);
    errorMessage = signal<string | null>(null);
    successMessage = signal<string | null>(null);

    // Form data
    formData: Partial<Course> = {
        title: '',
        description: '',
        category: '',
        level: 'Beginner',
        durationHours: 0,
        provider: '',
        courseUrl: '',
        isActive: true
    };

    ngOnInit() {
        this.loadCourses();
    }

    loadCourses() {
        this.isLoading.set(true);
        this.apiService.getCourses().subscribe({
            next: (data) => {
                this.courses.set(data);
                this.isLoading.set(false);
            },
            error: (err) => {
                console.error('Error loading courses:', err);
                this.isLoading.set(false);
            }
        });
    }

    openAddModal() {
        this.editingCourse.set(null);
        this.formData = {
            title: '',
            description: '',
            category: '',
            level: 'Beginner',
            durationHours: 0,
            provider: '',
            courseUrl: '',
            isActive: true
        };
        this.showModal.set(true);
    }

    openEditModal(course: Course) {
        this.editingCourse.set(course);
        this.formData = { ...course };
        this.showModal.set(true);
    }

    closeModal() {
        this.showModal.set(false);
    }

    saveCourse() {
        if (!this.formData.title) {
            this.errorMessage.set('Course Title is required.');
            return;
        }

        this.isLoading.set(true);
        this.errorMessage.set(null);

        if (this.editingCourse()) {
            this.apiService.updateCourse(this.editingCourse()!.courseId, this.formData).subscribe({
                next: () => this.handleSuccess('updated'),
                error: (err: any) => this.handleError(err)
            });
        } else {
            this.apiService.createCourse(this.formData).subscribe({
                next: () => this.handleSuccess('created'),
                error: (err: any) => this.handleError(err)
            });
        }
    }

    private handleSuccess(action: string) {
        this.loadCourses();
        this.closeModal();
        this.isLoading.set(false);
        this.successMessage.set(`Course ${action} successfully!`);
        setTimeout(() => this.successMessage.set(null), 3000);
    }

    private handleError(err: any) {
        console.error('API Error:', err);
        this.errorMessage.set(err.error?.message || 'Failed to save course. Please check if the database table exists.');
        this.isLoading.set(false);
    }

    deleteCourse(id: number) {
        if (confirm('Are you sure you want to delete this course?')) {
            this.apiService.deleteCourse(id).subscribe({
                next: () => this.loadCourses(),
                error: (err) => console.error('Error deleting course:', err)
            });
        }
    }
}
