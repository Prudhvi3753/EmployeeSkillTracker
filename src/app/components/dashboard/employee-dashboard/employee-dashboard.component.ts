import { Component, signal, inject, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService, Employee, UserSkill } from '../../../services/api.service';

interface DashboardMetrics {
    totalSkills: number;
    skillGaps: number;
    coursesEnrolled: number;
    completionPercentage: number;
}

interface DistributionItem {
    category: string;
    count: number;
}

interface LevelDistributionItem {
    level: string;
    count: number;
}

interface RoleReadiness {
    percentage: number;
    missingSkills: string[];
}

@Component({
    selector: 'app-employee-dashboard',
    standalone: true,
    imports: [CommonModule],
    template: `
<header class="header">
    @if (currentEmployee()) {
    <h1>Welcome back, {{ currentEmployee()?.name }}!</h1>
    } @else {
    <h1>Welcome back!</h1>
    }
    <p>Here's an overview of your skill development progress and recommendations.</p>
</header>

@if (isLoading()) {
<div class="loading-container">
    <div class="spinner"></div>
    <p style="margin-top: 1rem; color: #64748b; font-weight: 500;">Loading your dashboard...</p>
</div>
} @else {
<!-- KPI Metrics -->
<div class="metrics-grid">
    <div class="metric-card">
        <div class="metric-info">
            <span class="metric-label">Total Skills</span>
            <span class="metric-value">{{ metrics().totalSkills }}</span>
        </div>
        <div class="metric-icon icon-blue">
            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2.5">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
            </svg>
        </div>
    </div>

    <div class="metric-card">
        <div class="metric-info">
            <span class="metric-label">Skill Gaps</span>
            <span class="metric-value">{{ metrics().skillGaps }}</span>
        </div>
        <div class="metric-icon icon-orange">
            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2.5">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                <line x1="12" y1="9" x2="12" y2="13" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
        </div>
    </div>

    <div class="metric-card">
        <div class="metric-info">
            <span class="metric-label">Enrolled</span>
            <span class="metric-value">{{ metrics().coursesEnrolled }}</span>
        </div>
        <div class="metric-icon icon-purple">
            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2.5">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
            </svg>
        </div>
    </div>

    <div class="metric-card">
        <div class="metric-info">
            <span class="metric-label">Completion</span>
            <span class="metric-value">{{ metrics().completionPercentage }}%</span>
        </div>
        <div class="metric-icon icon-green">
            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2.5">
                <polyline points="22 11.08 12 19 5 12.5" />
                <circle cx="12" cy="12" r="10" />
            </svg>
        </div>
    </div>
</div>

<div class="dashboard-grid">
    <!-- Skill Category Distribution -->
    <div class="card">
        <div class="card-header">
            <h3 class="card-title">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#3b82f6" stroke-width="2">
                    <path d="M21.21 15.89A10 10 0 1 1 8 2.83" />
                    <path d="M22 12A10 10 0 0 0 12 2v10z" />
                </svg>
                Skill Category Distribution
            </h3>
        </div>
        <div class="distribution-list">
            @for (item of categoryDistribution(); track item.category) {
            <div class="dist-item">
                <div class="dist-info">
                    <span>{{ item.category }}</span>
                    <span>{{ item.count }} Skills</span>
                </div>
                <div class="progress-bg">
                    <div class="progress-fill"
                        [style.width.%]="metrics().totalSkills > 0 ? (item.count / metrics().totalSkills) * 100 : 0">
                    </div>
                </div>
            </div>
            }
        </div>
    </div>

    <!-- Skill Level Distribution -->
    <div class="card">
        <div class="card-header">
            <h3 class="card-title">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#3b82f6" stroke-width="2">
                    <line x1="18" y1="20" x2="18" y2="10" />
                    <line x1="12" y1="20" x2="12" y2="4" />
                    <line x1="6" y1="20" x2="6" y2="14" />
                </svg>
                Skill Level Distribution
            </h3>
        </div>
        <div class="chart-container">
            @for (item of levelDistribution(); track item.level) {
            <div class="chart-bar-wrapper">
                <div class="chart-bar" [style.height.px]="item.count * 40"></div>
                <span class="chart-label">{{ item.level }}</span>
            </div>
            }
        </div>
    </div>

    <!-- Role Readiness -->
    <div class="card">
        <div class="card-header">
            <h3 class="card-title">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#3b82f6" stroke-width="2">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                    <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
                Role Readiness
            </h3>
        </div>
        <div class="readiness-container">
            <div class="readiness-circle">
                <span class="readiness-value">{{ roleReadiness().percentage }}%</span>
                <span class="readiness-label">Ready</span>
            </div>
            <div class="missing-skills">
                <h4 style="font-size: 1rem; margin-bottom: 1rem; color: #1e293b;">Top Missing Skills for your Role:</h4>
                <div style="display: flex; flex-wrap: wrap;">
                    @for (skill of roleReadiness().missingSkills; track skill) {
                    <span class="skill-tag">{{ skill }}</span>
                    } @empty {
                    <p style="color: #10b981; font-weight: 600;">You have all the required skills!</p>
                    }
                </div>
            </div>
        </div>
    </div>

    <!-- Recommendations -->
    <div class="card">
        <div class="card-header">
            <h3 class="card-title">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#3b82f6" stroke-width="2">
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
                Top Roadmap Steps
            </h3>
        </div>
        <div class="distribution-list">
            @for (rec of recommendations().slice(0, 3); track rec.courseName) {
            <div class="dist-item" style="padding: 1rem; border: 1px solid #f1f5f9; border-radius: 0.5rem; background: #ffffff;">
                <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.5rem;">
                    <div style="flex: 1; padding-right: 0.5rem;">
                        <div style="font-weight: 700; color: #1e293b; font-size: 0.95rem; line-height: 1.2;">{{ rec.courseName }}</div>
                        <div style="font-size: 0.75rem; color: #94a3b8;">{{ rec.provider }}</div>
                    </div>
                    <span [class]="'priority-badge ' + (rec.priority?.toLowerCase() || 'medium')" 
                          style="padding: 0.15rem 0.4rem; border-radius: 4px; font-size: 0.6rem; font-weight: 700;">
                        {{ rec.priority }}
                    </span>
                </div>
                <div style="font-size: 0.8rem; color: #64748b; line-height: 1.4; margin-bottom: 0.75rem;">
                    {{ rec.reason }}
                </div>
                <button class="btn btn-primary" style="width: 100%; padding: 0.4rem; font-size: 0.8rem; font-weight: 600;">Enroll</button>
            </div>
            } @empty {
                <p style="text-align: center; color: #94a3b8; padding: 1rem; font-size: 0.85rem;">No recommendations yet.</p>
            }
        </div>
    </div>
</div>
}
    `,
    styles: [`
.header {
  margin-bottom: 2.5rem;
}

.header h1 {
  font-size: 2.25rem;
  font-weight: 800;
  color: #1e293b;
  margin-bottom: 0.5rem;
}

.header p {
  font-size: 1.125rem;
  color: #64748b;
  max-width: 600px;
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2.5rem;
}

.metric-card {
  background: white;
  padding: 1.5rem;
  border-radius: 1.25rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  border: 1px solid #f1f5f9;
  transition: transform 0.2s;
}

.metric-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
}

.metric-info {
  display: flex;
  flex-direction: column;
}

.metric-label {
  font-size: 0.875rem;
  font-weight: 600;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.025em;
  margin-bottom: 0.25rem;
}

.metric-value {
  font-size: 1.875rem;
  font-weight: 800;
  color: #1e293b;
}

.metric-icon {
  width: 56px;
  height: 56px;
  border-radius: 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
}

.icon-blue { background-color: #eff6ff; color: #3b82f6; }
.icon-orange { background-color: #fff7ed; color: #f97316; }
.icon-purple { background-color: #faf5ff; color: #a855f7; }
.icon-green { background-color: #f0fdf4; color: #22c55e; }

.dashboard-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(450px, 1fr));
  gap: 1.5rem;
}

.card {
  background: white;
  border-radius: 1.25rem;
  padding: 1.75rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
  border: 1px solid #f1f5f9;
}

.card-header {
  margin-bottom: 1.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 1.25rem;
  font-weight: 700;
  color: #1e293b;
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.distribution-list {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.dist-item {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.dist-info {
  display: flex;
  justify-content: space-between;
  font-weight: 600;
  color: #475569;
}

.progress-bg {
  height: 8px;
  background-color: #f1f5f9;
  border-radius: 4px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #3b82f6 0%, #60a5fa 100%);
  border-radius: 4px;
  transition: width 0.5s ease-out;
}

.chart-container {
  display: flex;
  justify-content: space-around;
  align-items: flex-end;
  height: 200px;
  padding-top: 1rem;
}

.chart-bar-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  width: 60px;
}

.chart-bar {
  width: 32px;
  background: linear-gradient(180deg, #3b82f6 0%, #60a5fa 100%);
  border-radius: 6px 6px 0 0;
  transition: height 0.3s ease-out;
}

.chart-label {
  font-size: 0.75rem;
  font-weight: 600;
  color: #64748b;
  text-align: center;
}

.readiness-container {
  display: flex;
  align-items: center;
  gap: 2rem;
}

.readiness-circle {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  border: 8px solid #eff6ff;
  border-top-color: #3b82f6;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.readiness-value {
  font-size: 1.75rem;
  font-weight: 800;
  color: #1e293b;
}

.readiness-label {
  font-size: 0.75rem;
  font-weight: 700;
  color: #64748b;
  text-transform: uppercase;
}

.skill-tag {
  background: #f1f5f9;
  color: #475569;
  padding: 0.375rem 0.875rem;
  border-radius: 2rem;
  font-size: 0.875rem;
  font-weight: 600;
  margin-right: 0.5rem;
  margin-bottom: 0.5rem;
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem;
}

.spinner {
  width: 48px;
  height: 48px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #3b82f6;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.priority-badge.high { background: #fef2f2; color: #ef4444; }
.priority-badge.medium { background: #fff7ed; color: #f97316; }
.priority-badge.low { background: #f0fdf4; color: #22c55e; }

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
    `]
})
export class EmployeeDashboardComponent implements OnInit {
    private apiService = inject(ApiService);

    protected currentEmployee = signal<Employee | null>(null);
    protected userSkills = signal<UserSkill[]>([]);
    protected recommendations = signal<any[]>([]);
    protected isLoading = signal(true);

    protected metrics = computed<DashboardMetrics>(() => {
        const skills = this.userSkills();
        const enrolled = 4;
        const completion = 65;
        const readiness = this.roleReadiness();

        return {
            totalSkills: skills.length,
            skillGaps: readiness.missingSkills.length,
            coursesEnrolled: enrolled,
            completionPercentage: completion
        };
    });

    protected categoryDistribution = computed<DistributionItem[]>(() => {
        const skills = this.userSkills();
        const dist: Record<string, number> = {};
        skills.forEach(us => {
            const cat = us.skill?.category || 'Uncategorized';
            dist[cat] = (dist[cat] || 0) + 1;
        });
        return Object.entries(dist).map(([category, count]) => ({ category, count }));
    });

    protected levelDistribution = computed<LevelDistributionItem[]>(() => {
        const skills = this.userSkills();
        const levels = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];
        const dist: Record<string, number> = {};
        levels.forEach(l => dist[l] = 0);
        skills.forEach(us => {
            const level = us.proficiencyLevel || 'Beginner';
            const normalized = levels.find(l => l.toLowerCase() === level.toLowerCase()) || 'Beginner';
            dist[normalized]++;
        });
        return levels.map(level => ({ level, count: dist[level] }));
    });

    protected roleReadiness = computed<RoleReadiness>(() => {
        const skills = this.userSkills();
        const role = this.currentEmployee()?.role || 'Employee';
        const requiredSkillsMap: Record<string, string[]> = {
            'Admin': ['Management', 'Strategy', 'Analytics', 'Communication'],
            'Employee': ['Communication', 'Teamwork', 'Technical Skills', 'Problem Solving'],
            'Software Engineer': ['Frontend', 'Backend', 'Database', 'Git', 'Cloud'],
            'Manager': ['Leadership', 'Planning', 'Budgetting', 'Coaching']
        };
        const required = requiredSkillsMap[role] || requiredSkillsMap['Employee'];
        const owned = skills.map(us => us.skill?.skillName || '');
        const missing = required.filter(rs => !owned.some(os => os.toLowerCase().includes(rs.toLowerCase())));
        const percentage = Math.round(((required.length - missing.length) / required.length) * 100);
        return { percentage, missingSkills: missing };
    });

    private readonly softwareEngineerRoadmap = [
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
        }
    ];

    ngOnInit() {
        const user = this.apiService.currentUser();
        if (user) {
            this.currentEmployee.set(user);
            this.loadDashboardData(user.employeeId);
        } else {
            this.recommendations.set(this.softwareEngineerRoadmap);
            this.isLoading.set(false);
        }
    }

    private loadDashboardData(employeeId: number) {
        this.isLoading.set(true);
        this.apiService.getUserSkills(employeeId).subscribe({
            next: (skills) => {
                this.userSkills.set(skills);
                this.isLoading.set(false);
            },
            error: (err) => {
                console.error('Error fetching user skills:', err);
                this.isLoading.set(false);
            }
        });

        this.apiService.getRecommendations(employeeId).subscribe({
            next: (recs) => {
                const combined = [...this.softwareEngineerRoadmap];
                recs.forEach(rec => {
                    if (!combined.some(r => r.courseName === rec.courseName)) {
                        combined.push(rec);
                    }
                });
                this.recommendations.set(combined);
            },
            error: (err) => {
                console.error('Error fetching recommendations:', err);
                this.recommendations.set(this.softwareEngineerRoadmap);
            }
        });
    }
}
