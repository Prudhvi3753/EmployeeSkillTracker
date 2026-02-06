import { Component, signal, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="analytics-view">
      <header class="header">
        <h1>Skill Analytics</h1>
        <p class="text-secondary">Insights into workforce capabilities and trends.</p>
      </header>

      <div class="grid">
        <div class="card">
          <h3 class="card-title">Skill Distribution</h3>
          <p class="text-secondary" style="margin-bottom: 1.5rem;">Visual breakdown of employee mastery across tech stacks.</p>
          <div class="dist-list">
            @for (item of distribution() | keyvalue; track item.key) {
              <div class="stat-group" style="margin-bottom: 1.5rem;">
                <div class="user-stat" style="padding: 0;">
                  <span>{{ item.key }}</span>
                  <span class="role-badge">{{ item.value }} Employees</span>
                </div>
                <div class="progress-bar">
                  <div class="progress-fill" [style.width]="(item.value * 20) + '%'"></div>
                </div>
              </div>
            }
          </div>
        </div>

        <div class="card">
          <h3 class="card-title">Recent Skill Interests</h3>
          <p class="text-secondary" style="margin-bottom: 1.5rem;">Latest interactions and search trends from the portal.</p>
          <div class="interaction-list">
            @for (interaction of interactions(); track interaction.id) {
              <div class="interaction-item" style="border-left: 2px solid var(--accent-color); padding-left: 1rem; margin-bottom: 1rem;">
                <div class="user-stat" style="padding: 0;">
                  <span style="font-weight: 500;">{{ interaction.skillName }}</span>
                  <span class="role-badge" style="font-size: 0.65rem;">{{ interaction.interactionType }}</span>
                </div>
                <div class="text-secondary" style="font-size: 0.75rem; margin-top: 0.25rem;">
                  {{ interaction.timestamp | date:'MMM d, h:mm a' }}
                </div>
              </div>
            } @empty {
              <p class="text-secondary">No recent activity found.</p>
            }
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .analytics-view { padding: 0; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(400px, 1fr)); gap: 1.5rem; }
  `]
})
export class AnalyticsComponent implements OnInit {
  private apiService = inject(ApiService);

  protected distribution = signal<Record<string, number>>({});
  protected interactions = signal<any[]>([]);

  ngOnInit() {
    this.apiService.getSkillDistribution().subscribe(data => this.distribution.set(data));
    this.apiService.getRecentInteractions(5).subscribe(data => this.interactions.set(data));
  }
}
