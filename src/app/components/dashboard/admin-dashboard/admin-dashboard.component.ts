import { Component, signal, inject, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService, Employee, Skill } from '../../../services/api.service';

interface AdminMetrics {
    totalEmployees: number;
    totalSkills: number;
    skillCompliance: number;
    activeLearners: number;
}

@Component({
    selector: 'app-admin-dashboard',
    standalone: true,
    imports: [CommonModule],
    template: `
<header class="header">
    <h1>System Overview</h1>
    <p>Overview of organizational skill progress and employee engagement.</p>
</header>

@if (isLoading()) {
<div class="loading-container">
    <div class="spinner"></div>
    <p style="margin-top: 1rem; color: #64748b;">Loading admin metrics...</p>
</div>
} @else {
<div class="metrics-grid">
    <div class="metric-card">
        <div class="metric-info">
            <span class="metric-label">Total Employees</span>
            <span class="metric-value">{{ metrics().totalEmployees }}</span>
        </div>
        <div class="metric-icon icon-blue">
            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2.5">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
        </div>
    </div>

    <div class="metric-card">
        <div class="metric-info">
            <span class="metric-label">System Skills</span>
            <span class="metric-value">{{ metrics().totalSkills }}</span>
        </div>
        <div class="metric-icon icon-purple">
            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2.5">
                <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
            </svg>
        </div>
    </div>

    <div class="metric-card">
        <div class="metric-info">
            <span class="metric-label">Skill Compliance</span>
            <span class="metric-value">{{ metrics().skillCompliance }}%</span>
        </div>
        <div class="metric-icon icon-green">
            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2.5">
                <polyline points="22 11.08 12 19 5 12.5" />
                <circle cx="12" cy="12" r="10" />
            </svg>
        </div>
    </div>

    <div class="metric-card">
        <div class="metric-info">
            <span class="metric-label">Active Learners</span>
            <span class="metric-value">{{ metrics().activeLearners }}</span>
        </div>
        <div class="metric-icon icon-orange">
            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2.5">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
            </svg>
        </div>
    </div>
</div>

<div class="dashboard-grid">
    <div class="card">
        <div class="card-header">
            <h3 class="card-title">Top Skills in Demand</h3>
        </div>
        <div class="distribution-list">
            <div class="dist-item">
                <div class="dist-info"><span>Cloud Architecture</span><span>85% Compliance</span></div>
                <div class="progress-bg">
                    <div class="progress-fill" style="width: 85%"></div>
                </div>
            </div>
            <div class="dist-item">
                <div class="dist-info"><span>Backend Development</span><span>72% Compliance</span></div>
                <div class="progress-bg">
                    <div class="progress-fill" style="width: 72%"></div>
                </div>
            </div>
            <div class="dist-item">
                <div class="dist-info"><span>Data Science</span><span>45% Compliance</span></div>
                <div class="progress-bg">
                    <div class="progress-fill" style="width: 45%; background: #f97316;"></div>
                </div>
            </div>
        </div>
    </div>

    <div class="card">
        <div class="card-header">
            <h3 class="card-title">Recent Activity Across Org</h3>
        </div>
        <div class="activity-feed">
            <div class="activity-item"
                style="display: flex; gap: 1rem; margin-bottom: 1rem; border-bottom: 1px solid #f1f5f9; padding-bottom: 0.5rem;">
                <div style="font-weight: 700;">John Doe</div>
                <div style="color: #64748b;">Completed 'AWS Solutions Architect'</div>
            </div>
            <div class="activity-item"
                style="display: flex; gap: 1rem; margin-bottom: 1rem; border-bottom: 1px solid #f1f5f9; padding-bottom: 0.5rem;">
                <div style="font-weight: 700;">Jane Smith</div>
                <div style="color: #64748b;">Added 'Angular' to skills</div>
            </div>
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

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
    `]
})
export class AdminDashboardComponent implements OnInit {
    private apiService = inject(ApiService);

    protected employees = signal<Employee[]>([]);
    protected skills = signal<Skill[]>([]);
    protected isLoading = signal(true);

    protected metrics = computed<AdminMetrics>(() => {
        return {
            totalEmployees: this.employees().length,
            totalSkills: this.skills().length,
            skillCompliance: 82, // Mocked
            activeLearners: Math.round(this.employees().length * 0.7) // Mocked
        };
    });

    ngOnInit() {
        this.loadAdminData();
    }

    private loadAdminData() {
        this.isLoading.set(true);
        this.apiService.getEmployees().subscribe({
            next: (data) => this.employees.set(data),
            error: (err) => console.error('Error fetching employees:', err)
        });

        this.apiService.getSkills().subscribe({
            next: (data) => {
                this.skills.set(data);
                this.isLoading.set(false);
            },
            error: (err) => {
                console.error('Error fetching skills:', err);
                this.isLoading.set(false);
            }
        });
    }
}
