import { Routes } from '@angular/router';
import { ProfileComponent } from './components/profile/profile.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { LoginComponent } from './components/auth/login/login.component';
import { RegisterComponent } from './components/auth/register/register.component';
import { MySkillsComponent } from './components/my-skills/my-skills.component';

// Employee Components
import { RecommendationsComponent } from './components/recommendations/recommendations.component';
import { LearningProgressComponent } from './components/learning-progress/learning-progress.component';
import { EmployeeCourseComponent } from './components/courses/employee-course.component';

// Admin Components
import { EmployeeListComponent } from './components/admin/employee-list/employee-list.component';
import { SkillManagementComponent } from './components/admin/skill-management/skill-management.component';
import { CourseManagementComponent } from './components/admin/course-management/course-management.component';
import { ReportsComponent } from './components/admin/reports/reports.component';

export const routes: Routes = [
    { path: '', redirectTo: 'login', pathMatch: 'full' },

    // Auth
    { path: 'login', component: LoginComponent },
    { path: 'register', component: RegisterComponent },

    // Core
    { path: 'dashboard', component: DashboardComponent },
    { path: 'profile', component: ProfileComponent },
    { path: 'my-skills', component: MySkillsComponent },

    // Employee Routes
    { path: 'recommendations', component: RecommendationsComponent },
    { path: 'learning-progress', component: LearningProgressComponent },
    { path: 'courses', component: EmployeeCourseComponent },

    // Admin Routes
    { path: 'admin/employees', component: EmployeeListComponent },
    { path: 'admin/skills', component: SkillManagementComponent },
    { path: 'admin/courses', component: CourseManagementComponent },
    { path: 'admin/reports', component: ReportsComponent }
];
