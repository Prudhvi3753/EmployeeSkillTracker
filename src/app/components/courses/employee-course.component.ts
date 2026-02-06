import { Component, inject, signal, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService, Course, CourseRegistration } from '../../services/api.service';

@Component({
    selector: 'app-employee-course',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './employee-course.component.html',
    styleUrl: './employee-course.component.css'
})
export class EmployeeCourseComponent implements OnInit {
    private apiService = inject(ApiService);

    courses = signal<Course[]>([]);
    userRegistrations = signal<CourseRegistration[]>([]);
    isLoading = signal<boolean>(false);
    searchQuery = signal<string>('');
    selectedCategory = signal<string>('All');

    // Computed properties for filtering
    categories = computed(() => {
        const cats = this.courses().map(c => c.category || 'General');
        return ['All', ...new Set(cats)];
    });

    filteredCourses = computed(() => {
        let list = this.courses();

        if (this.selectedCategory() !== 'All') {
            list = list.filter(c => (c.category || 'General') === this.selectedCategory());
        }

        if (this.searchQuery()) {
            const q = this.searchQuery().toLowerCase();
            list = list.filter(c =>
                c.title.toLowerCase().includes(q) ||
                (c.description?.toLowerCase().includes(q))
            );
        }

        return list;
    });

    ngOnInit() {
        this.loadData();
    }

    loadData() {
        this.isLoading.set(true);
        const currentUser = this.apiService.currentUser();
        if (!currentUser) return;

        // Load courses and registrations in parallel
        this.apiService.getCourses().subscribe(courses => {
            this.courses.set(courses.filter(c => c.isActive));

            this.apiService.getLearningProgress(currentUser.employeeId).subscribe(regs => {
                this.userRegistrations.set(regs);
                this.isLoading.set(false);
            });
        });
    }

    isEnrolled(courseId: number): boolean {
        return this.userRegistrations().some(r => r.courseId === courseId);
    }

    getRegistrationStatus(courseId: number): string {
        const reg = this.userRegistrations().find(r => r.courseId === courseId);
        return reg ? reg.status : 'None';
    }

    enroll(courseId: number) {
        const currentUser = this.apiService.currentUser();
        if (!currentUser) return;

        this.apiService.enrollInCourse(courseId, currentUser.employeeId).subscribe({
            next: (newReg) => {
                this.userRegistrations.update(regs => [...regs, newReg]);
            },
            error: (err) => console.error('Enrollment failed:', err)
        });
    }

    openCourse(course: Course) {
        if (course.courseUrl) {
            window.open(course.courseUrl, '_blank');
        }
    }
}
