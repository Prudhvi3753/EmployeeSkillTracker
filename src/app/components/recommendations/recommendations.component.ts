import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService, Recommendation } from '../../services/api.service';

@Component({
    selector: 'app-recommendations',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './recommendations.component.html',
    styleUrl: './recommendations.component.css'
})
export class RecommendationsComponent implements OnInit {
    private apiService = inject(ApiService);

    protected recommendations = signal<Recommendation[]>([]);
    protected isLoading = signal(true);
    protected error = signal<string | null>(null);

    private readonly softwareEngineerRoadmap: Recommendation[] = [
        {
            courseName: 'Industrial Full-Stack Development',
            provider: 'TalentForge Academy',
            priority: 'High',
            reason: 'Foundational roadmap to master Frontend, Backend, and Database integration.',
            skillName: 'Full Stack'
        },
        {
            courseName: 'Data Structures & Algorithms Mastery',
            provider: 'Coursera',
            priority: 'High',
            reason: 'Essential for problem-solving and clear technical interviews.',
            skillName: 'Computer Science'
        },
        {
            courseName: 'Clean Code & Design Patterns',
            provider: 'Udemy',
            priority: 'High',
            reason: 'Mandatory for writing maintainable, professional-grade software.',
            skillName: 'Software Engineering'
        },
        {
            courseName: 'Git & Agile Team Collaboration',
            provider: 'LinkedIn Learning',
            priority: 'High',
            reason: 'Learn to work effectively in a modern development team environment.',
            skillName: 'DevOps'
        },
        {
            courseName: 'Modern Database Design & SQL',
            provider: 'Pluralsight',
            priority: 'Medium',
            reason: 'Crucial for building scalable data-driven applications.',
            skillName: 'Database'
        }
    ];

    ngOnInit() {
        const user = this.apiService.currentUser();
        if (user) {
            this.loadRecommendations(user.employeeId);
        } else {
            // Even if no user, show the roadmap
            this.recommendations.set(this.softwareEngineerRoadmap);
            this.isLoading.set(false);
        }
    }

    private loadRecommendations(employeeId: number) {
        this.isLoading.set(true);
        this.apiService.getRecommendations(employeeId).subscribe({
            next: (data) => {
                // Combine API results with roadmap, avoiding duplicates
                const combined = [...this.softwareEngineerRoadmap];
                data.forEach(rec => {
                    if (!combined.some(r => r.courseName === rec.courseName)) {
                        combined.push(rec);
                    }
                });
                this.recommendations.set(combined);
                this.isLoading.set(false);
            },
            error: (err) => {
                console.error('Error fetching recommendations:', err);
                // Fallback to roadmap on error
                this.recommendations.set(this.softwareEngineerRoadmap);
                this.isLoading.set(false);
            }
        });
    }

    protected getPriorityClass(priority: string): string {
        switch (priority.toLowerCase()) {
            case 'high': return 'priority-high';
            case 'medium': return 'priority-medium';
            case 'low': return 'priority-low';
            default: return '';
        }
    }
}
