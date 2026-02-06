import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService, UserProfile } from '../../services/api.service';

@Component({
    selector: 'app-profile',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './profile.component.html',
    styleUrl: './profile.component.css'
})
export class ProfileComponent implements OnInit {
    private apiService = inject(ApiService);

    protected profile = signal<UserProfile | null>(null);
    protected isLoading = signal(true);
    protected isSaving = signal(false);
    protected error = signal<string | null>(null);
    protected message = signal<{ text: string, type: 'success' | 'error' } | null>(null);

    ngOnInit() {
        const user = this.apiService.currentUser();
        console.log('ProfileComponent Init - Current User:', user);

        if (user) {
            if (user.userId) {
                this.loadProfile(user.userId);
            } else {
                console.error('User object found but userId is missing:', user);
                this.error.set(`User identified (Employee ID: ${user.employeeId}) but User ID is missing. Please log out and back in.`);
                this.isLoading.set(false);
            }
        } else {
            this.isLoading.set(false);
            this.error.set('No active session found. Please log in.');
        }
    }

    loadProfile(userId: number) {
        this.isLoading.set(true);
        this.error.set(null);
        this.apiService.getUserProfile(userId).subscribe({
            next: (data) => {
                this.profile.set(data);
                this.isLoading.set(false);
            },
            error: (err) => {
                console.error('Error loading profile:', err);
                this.error.set('Failed to load profile details.');
                this.isLoading.set(false);
            }
        });
    }

    saveProfile() {
        const data = this.profile();
        if (!data || !data.userId) return;

        this.isSaving.set(true);
        this.apiService.updateUserProfile(data.userId, data).subscribe({
            next: () => {
                this.isSaving.set(false);
                this.showMessage('Profile updated successfully!', 'success');
            },
            error: (err) => {
                console.error('Error saving profile:', err);
                this.isSaving.set(false);
                this.showMessage('Failed to update profile. Please try again.', 'error');
            }
        });
    }

    private showMessage(text: string, type: 'success' | 'error') {
        this.message.set({ text, type });
        setTimeout(() => this.message.set(null), 3000);
    }
}
