import { Component, signal, inject, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService, Skill, UserSkill } from '../../services/api.service';

@Component({
    selector: 'app-my-skills',
    standalone: true,
    imports: [CommonModule, FormsModule],
    template: `
<header class="header">
    <div class="header-content">
        <div class="header-text">
            <h1>My Skills</h1>
            <p>Manage and track your professional skills and growth.</p>
        </div>
        <button class="btn-add-skill" (click)="showAddModal.set(true)">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            <span>Add New Skill</span>
        </button>
    </div>
</header>

@if (isLoading()) {
<div class="loading-container">
    <div class="spinner"></div>
    <p style="margin-top: 1rem; color: #64748b;">NEW - Loading Skills Data...</p>
</div>
} @else {
<div class="skills-grid">
    @for (us of userSkills(); track us.userSkillId) {
    <div class="skill-card">
        <div class="skill-header">
            <div>
                <span class="skill-category">{{ us.skill?.category }}</span>
                <h3 class="skill-name">{{ us.skill?.skillName }}</h3>
            </div>
            <button class="icon-btn delete" (click)="removeSkill(us.userSkillId)">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="3 6 5 6 21 6" />
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                </svg>
            </button>
        </div>

        <div class="skill-meta">
            <div class="meta-item">
                <span class="label">Proficiency</span>
                <select [ngModel]="us.proficiencyLevel" (ngModelChange)="updateSkill(us, $event)" class="level-select">
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                    <option value="Expert">Expert</option>
                </select>
            </div>
            <div class="meta-item">
                <span class="label">Last Updated</span>
                <span class="value">{{ us.lastUpdated | date:'mediumDate' }}</span>
            </div>
        </div>
    </div>
    } @empty {
    <div class="empty-state">
        <p>No skills added yet. Start by adding your first skill!</p>
    </div>
    }
</div>
}

<!-- Add Skill Modal -->
@if (showAddModal()) {
<div class="modal-overlay">
    <div class="modal-content">
        <div class="modal-header">
            <h2>Add New Skill</h2>
            <button class="icon-btn" (click)="showAddModal.set(false)">&times;</button>
        </div>

        <div class="modal-body">
            <div class="form-group">
                <label>Entry Mode</label>
                <div class="toggle-container">
                    <button type="button" 
                            class="toggle-btn" 
                            [class.active]="!isManualEntry()" 
                            (click)="isManualEntry.set(false)">
                        Select from List
                    </button>
                    <button type="button" 
                            class="toggle-btn" 
                            [class.active]="isManualEntry()" 
                            (click)="isManualEntry.set(true)">
                        Manual Entry
                    </button>
                </div>
            </div>

            @if (!isManualEntry()) {
                <div class="form-group">
                    <label>Select Skill</label>
                    <select [(ngModel)]="newSkill.skillId" class="form-control">
                        <option [value]="0">Choose a skill...</option>
                        @for (s of availableSkills(); track s.skillId) {
                        <option [value]="s.skillId">{{ s.skillName }} ({{ s.category }})</option>
                        }
                    </select>
                </div>
            } @else {
                <div class="form-group">
                    <label>Skill Name</label>
                    <input type="text" 
                           [(ngModel)]="newSkillName" 
                           class="form-control" 
                           placeholder="e.g., TypeScript, Project Management">
                </div>
                <div class="form-group">
                    <label>Category</label>
                    <input type="text" 
                           [(ngModel)]="newSkillCategory" 
                           class="form-control" 
                           placeholder="e.g., Programming, Soft Skills">
                </div>
            }

            <div class="form-group">
                <label>Proficiency Level</label>
                <select [(ngModel)]="newSkill.proficiencyLevel" class="form-control">
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                    <option value="Expert">Expert</option>
                </select>
            </div>

        </div>

        <div class="modal-footer">
            <button class="btn btn-secondary" (click)="showAddModal.set(false)">Cancel</button>
            <button class="btn btn-primary" (click)="addSkill()" [disabled]="!canAddSkill()">Add Skill</button>
        </div>
    </div>
</div>
}
    `,
    styles: [`
.header {
    margin-bottom: 2.5rem;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-radius: 1.5rem;
    padding: 2rem 2.5rem;
    box-shadow: 0 10px 30px rgba(102, 126, 234, 0.2);
    position: relative;
    overflow: hidden;
}

.header::before {
    content: '';
    position: absolute;
    top: -50%;
    right: -50%;
    width: 200%;
    height: 200%;
    background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%);
    animation: pulse 15s ease-in-out infinite;
}

@keyframes pulse {
    0%, 100% { transform: translate(0, 0); }
    50% { transform: translate(-10%, -10%); }
}

.header-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
    position: relative;
    z-index: 1;
}

.header-text h1 {
    font-size: 2.25rem;
    font-weight: 800;
    color: #ffffff;
    margin-bottom: 0.5rem;
    text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.header-text p {
    color: rgba(255, 255, 255, 0.9);
    font-size: 1.1rem;
    margin: 0;
}

.btn-add-skill {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    background: white;
    color: #667eea;
    border: none;
    padding: 0.875rem 1.75rem;
    border-radius: 0.75rem;
    font-size: 1rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s ease;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.btn-add-skill:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.2);
    background: #f8f9ff;
}

.btn-add-skill:active {
    transform: translateY(0);
}

.btn-add-skill svg {
    transition: transform 0.3s ease;
}

.btn-add-skill:hover svg {
    transform: rotate(90deg);
}

.skills-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
    gap: 1.5rem;
}

.skill-card {
    background: white;
    border-radius: 1rem;
    padding: 1.5rem;
    border: 1px solid #f1f5f9;
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
    transition: transform 0.2s, box-shadow 0.2s;
}

.skill-card:hover {
    transform: translateY(-4px);
    box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
}

.skill-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 1.5rem;
}

.skill-category {
    font-size: 0.75rem;
    font-weight: 700;
    color: #3b82f6;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    background: #eff6ff;
    padding: 0.25rem 0.5rem;
    border-radius: 0.5rem;
}

.skill-name {
    font-size: 1.25rem;
    font-weight: 700;
    color: #1e293b;
    margin-top: 0.5rem;
}

.icon-btn.delete {
    color: #94a3b8;
    padding: 0.5rem;
    border-radius: 0.5rem;
}

.icon-btn.delete:hover {
    color: #ef4444;
    background: #fef2f2;
}

.skill-meta {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 1rem;
    padding-top: 1rem;
    border-top: 1px solid #f1f5f9;
}

.meta-item {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
}

.meta-item:first-child {
    grid-column: span 2;
    margin-bottom: 0.5rem;
}

.label {
    font-size: 0.75rem;
    font-weight: 600;
    color: #94a3b8;
    text-transform: uppercase;
}

.value {
    font-size: 0.9375rem;
    font-weight: 600;
    color: #1e293b;
}

.level-select {
    width: 100%;
    padding: 0.5rem;
    border-radius: 0.5rem;
    border: 1px solid #e2e8f0;
    background: #f8fafc;
    font-weight: 600;
    color: #1e293b;
    cursor: pointer;
}

/* Modal Styles */
.modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    backdrop-filter: blur(4px);
}

.modal-content {
    background: white;
    border-radius: 1.25rem;
    width: 100%;
    max-width: 500px;
    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
}

.modal-header {
    padding: 1.5rem;
    border-bottom: 1px solid #f1f5f9;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.modal-body {
    padding: 1.5rem;
}

.modal-footer {
    padding: 1.5rem;
    border-top: 1px solid #f1f5f9;
    display: flex;
    justify-content: flex-end;
    gap: 1rem;
}

.form-group {
    margin-bottom: 1.25rem;
}

.form-group label {
    display: block;
    font-size: 0.875rem;
    font-weight: 600;
    color: #1e293b;
    margin-bottom: 0.5rem;
}

.toggle-container {
    display: flex;
    gap: 0.5rem;
    background: #f1f5f9;
    padding: 0.25rem;
    border-radius: 0.75rem;
}

.toggle-btn {
    flex: 1;
    padding: 0.625rem 1rem;
    border: none;
    background: transparent;
    color: #64748b;
    font-weight: 600;
    font-size: 0.875rem;
    border-radius: 0.5rem;
    cursor: pointer;
    transition: all 0.2s ease;
}

.toggle-btn.active {
    background: white;
    color: #3b82f6;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.toggle-btn:hover:not(.active) {
    color: #1e293b;
}

.form-control {
    width: 100%;
    padding: 0.75rem;
    border-radius: 0.75rem;
    border: 1px solid #e2e8f0;
    font-size: 1rem;
}

.empty-state {
    grid-column: 1 / -1;
    text-align: center;
    padding: 4rem;
    background: white;
    border-radius: 1rem;
    border: 2px dashed #e2e8f0;
    color: #64748b;
    font-size: 1.125rem;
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
export class MySkillsComponent implements OnInit {
    private apiService = inject(ApiService);

    protected userSkills = signal<UserSkill[]>([]);
    protected allSkills = signal<Skill[]>([]);
    protected isLoading = signal(true);
    protected showAddModal = signal(false);
    protected isManualEntry = signal(false);
    protected newSkillName = '';
    protected newSkillCategory = '';

    protected newSkill = {
        skillId: 0,
        proficiencyLevel: 'Beginner'
    };

    protected availableSkills = computed(() => {
        const ownedIds = this.userSkills().map(us => us.skillId);
        return this.allSkills().filter(s => !ownedIds.includes(s.skillId));
    });

    protected canAddSkill(): boolean {
        if (this.isManualEntry()) {
            return this.newSkillName.trim() !== '' && this.newSkillCategory.trim() !== '';
        }
        return this.newSkill.skillId !== 0;
    }

    constructor() {
        // Use an effect to reload data if the user changes (e.g., full profile load)
        const user = this.apiService.currentUser();
        if (user) {
            this.loadSkills(user.employeeId);
        }
    }

    ngOnInit() {
        // Just a fallback in case constructor didn't catch it
        if (this.isLoading() && this.apiService.currentUser()) {
            this.loadSkills(this.apiService.currentUser()!.employeeId);
        } else if (!this.apiService.currentUser()) {
            this.isLoading.set(false);
        }
    }

    private loadSkills(employeeId: number) {
        this.isLoading.set(true);
        this.apiService.getUserSkills(employeeId).subscribe({
            next: (data) => {
                this.userSkills.set(data);
                this.isLoading.set(false);
            },
            error: (err) => {
                console.error('Error loading user skills:', err);
                this.isLoading.set(false);
            }
        });

        this.apiService.getSkills().subscribe({
            next: (data) => {
                console.log('API: Fetched All Skills:', data);
                if (data.length === 0) console.warn('API returned 0 skills!');
                this.allSkills.set(data);
            },
            error: (err) => console.error('Error loading all skills:', err)
        });
    }

    addSkill() {
        const user = this.apiService.currentUser();
        if (!user) {
            console.error('No user logged in');
            return;
        }

        console.log('Adding skill - Manual Entry Mode:', this.isManualEntry());

        if (this.isManualEntry()) {
            // Manual entry mode: create new skill first, then add to user
            const newSkill: Skill = {
                skillId: 0,
                skillName: this.newSkillName.trim(),
                category: this.newSkillCategory.trim()
            };

            console.log('Creating new skill:', newSkill);

            this.apiService.createSkill(newSkill).subscribe({
                next: (createdSkill) => {
                    console.log('Skill created/retrieved successfully:', createdSkill);

                    // Now add the newly created skill to the user
                    const payload: UserSkill = {
                        userSkillId: 0,
                        employeeId: user.employeeId,
                        skillId: createdSkill.skillId,
                        proficiencyLevel: this.newSkill.proficiencyLevel,
                        experienceYears: 1, // Default for new skills
                        lastUpdated: new Date().toISOString()
                    };

                    console.log('Adding skill to user:', payload);

                    this.apiService.addUserSkill(payload).subscribe({
                        next: () => {
                            console.log('Skill added to user successfully');
                            this.loadSkills(user.employeeId);
                            this.resetModal();
                        },
                        error: (err) => {
                            console.error('Error adding skill to user:', err);
                            const errMsg = err.error?.message || err.error?.details || 'Please try again.';
                            if (err.status === 409 || errMsg.includes('already')) {
                                alert('You already have this skill in your profile.');
                            } else {
                                alert(`Failed to add skill: ${errMsg}\n\nStatus: ${err.status}`);
                            }
                        }
                    });
                },
                error: (err) => {
                    console.error('Error creating skill:', err);
                    const errMsg = err.error?.message || err.error?.details || err.message;
                    alert(`Failed to create/fetch skill: ${errMsg}\n\nStatus: ${err.status}`);
                }
            });
        } else {
            // Dropdown mode: add existing skill to user
            if (this.newSkill.skillId === 0) {
                console.warn('No skill selected');
                return;
            }

            console.log('Adding existing skill:', this.newSkill.skillId);

            const payload: UserSkill = {
                userSkillId: 0,
                employeeId: user.employeeId,
                skillId: Number(this.newSkill.skillId),
                proficiencyLevel: this.newSkill.proficiencyLevel,
                experienceYears: 1, // Default for now
                lastUpdated: new Date().toISOString()
            };

            this.apiService.addUserSkill(payload).subscribe({
                next: () => {
                    console.log('Skill added to user successfully');
                    this.loadSkills(user.employeeId);
                    this.resetModal();
                },
                error: (err) => {
                    console.error('Error adding skill:', err);
                    const msg = err.error?.message || 'Error occurred while saving';
                    const detail = err.error?.details || '';
                    alert(`Failed to add skill: ${msg}\n${detail}\n\nStatus: ${err.status}`);
                }
            });
        }
    }

    private resetModal() {
        this.showAddModal.set(false);
        this.isManualEntry.set(false);
        this.newSkill = { skillId: 0, proficiencyLevel: 'Beginner' };
        this.newSkillName = '';
        this.newSkillCategory = '';
    }

    updateSkill(userSkill: UserSkill, level: string) {
        const updated = { ...userSkill, proficiencyLevel: level };
        this.apiService.updateUserSkill(userSkill.userSkillId, updated).subscribe({
            next: () => this.loadSkills(userSkill.employeeId),
            error: (err) => console.error('Error updating skill:', err)
        });
    }

    removeSkill(id: number) {
        if (confirm('Are you sure you want to remove this skill?')) {
            this.apiService.deleteUserSkill(id).subscribe({
                next: () => {
                    const user = this.apiService.currentUser();
                    if (user) this.loadSkills(user.employeeId);
                },
                error: (err) => console.error('Error removing skill:', err)
            });
        }
    }
}
