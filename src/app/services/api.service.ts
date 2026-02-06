import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, tap } from 'rxjs';

export interface User {
    userId: number;
    employeeId: number;
    email: string;
    role: string;
}

export interface Employee {
    userId?: number;
    employeeId: number;
    name: string;
    email: string;
    role: string;
    targetRole?: string;
    experienceYears?: number;
    department?: string;
    phone?: string;
    isActive?: boolean;
    skillCount?: number;
    gapCount?: number;
}

export interface Skill {
    skillId: number;
    skillName: string;
    category: string;
}

export interface UserSkill {
    userSkillId: number;
    employeeId: number;
    skillId: number;
    proficiencyLevel: string;
    experienceYears: number;
    lastUpdated: string;
    skill?: Skill;
}

export interface Recommendation {
    courseName: string;
    provider: string;
    priority: 'High' | 'Medium' | 'Low';
    reason: string;
    skillName: string;
    skillId?: number;
}

export interface Course {
    courseId: number;
    title: string;
    description?: string;
    category?: string;
    level: 'Beginner' | 'Intermediate' | 'Advanced';
    durationHours: number;
    provider?: string;
    courseUrl?: string;
    isActive: boolean;
    createdAt?: string;
    updatedAt?: string;
}

export interface CourseRegistration {
    registrationId: number;
    employeeId: number;
    courseId: number;
    status: 'Registered' | 'In Progress' | 'Completed' | 'Dropped';
    registeredAt: string;
    completedAt?: string;
    course?: Course;
}

export interface UserProfile {
    profileId: number;
    userId: number;
    fullName: string;
    email: string;
    phoneNumber?: string;
    department?: string;
    currentRole?: string;
    targetRole?: string;
    yearsOfExperience?: number;
    createdAt?: string;
    updatedAt?: string;
}

@Injectable({
    providedIn: 'root'
})
export class ApiService {
    private http = inject(HttpClient);
    private baseUrl = 'http://localhost:5000/api';
    private recommendationCache = new Map<number, Recommendation[]>();

    // State
    currentUser = signal<Employee | null>(this.loadUserFromStorage());

    constructor() {
        // Effect to sync signal changes to storage might be better, but direct set is simpler for now.
    }

    private loadUserFromStorage(): Employee | null {
        const stored = localStorage.getItem('currentUser');
        return stored ? JSON.parse(stored) : null;
    }

    setCurrentUser(user: any) {
        console.log('--- SESSION UPDATE START ---');
        console.log('Login Response Raw:', user);

        // Handle ALL possible variations of ID names
        const empId = user.employeeId || user.EmployeeId || user.id || user.Id;
        const uId = user.userId || user.UserId;
        const email = user.email || user.Email;
        let role = user.role || user.Role || 'Employee';

        if (role) {
            role = role.toLowerCase() === 'admin' ? 'Admin' : 'Employee';
        }

        const basicUser: Employee = {
            userId: uId,
            employeeId: empId,
            name: email?.split('@')[0] || 'User',
            email: email,
            role: role
        };

        console.log('Mapped Basic User:', basicUser);

        // Set state and storage immediately
        this.currentUser.set(basicUser);
        localStorage.setItem('currentUser', JSON.stringify(basicUser));

        if (!empId) {
            console.error('CRITICAL: No employee ID found in user object!');
            return;
        }

        // Fetch full profile for the real name
        this.getEmployee(empId).subscribe({
            next: (employee) => {
                console.log('Profile Sync - Backend Data:', employee);

                if (employee.role) {
                    employee.role = employee.role.toLowerCase() === 'admin' ? 'Admin' : 'Employee';
                }

                const current = this.currentUser();
                // Ensure userId is NEVER lost during this merge
                const updatedUser = {
                    ...employee,
                    userId: uId || current?.userId,
                    employeeId: empId
                };

                this.currentUser.set(updatedUser);
                localStorage.setItem('currentUser', JSON.stringify(updatedUser));
                console.log('--- SESSION SYNC COMPLETE ---');
                console.log('Final Persistent User:', this.currentUser());
            },
            error: (err) => console.error('Failed to sync employee profile:', err)
        });
    }

    logout() {
        this.currentUser.set(null);
        localStorage.removeItem('currentUser');
    }

    // Users
    getUsers(): Observable<User[]> {
        return this.http.get<User[]>(`${this.baseUrl}/users`);
    }

    getUser(id: number | string): Observable<User> {
        return this.http.get<User>(`${this.baseUrl}/users/${id}`);
    }

    createUser(user: User): Observable<User> {
        return this.http.post<User>(`${this.baseUrl}/users`, user);
    }

    // Employees
    getEmployees(): Observable<Employee[]> {
        return this.http.get<Employee[]>(`${this.baseUrl}/employees`);
    }

    getEmployee(id: number | string): Observable<Employee> {
        return this.http.get<any>(`${this.baseUrl}/employees/${id}`).pipe(
            map(data => {
                if (!data) throw new Error('Employee data is null');

                // Map from backend PascalCase or current camelCase
                const normalized: Employee = {
                    ...data,
                    userId: data.userId || data.UserId,
                    employeeId: data.employeeId || data.EmployeeId,
                    name: data.name || data.Name,
                    email: data.email || data.Email,
                    role: (data.role || data.Role || 'Employee').toLowerCase() === 'admin' ? 'Admin' : 'Employee',
                    targetRole: data.targetRole || data.TargetRole,
                    experienceYears: data.experienceYears !== undefined ? data.experienceYears : data.ExperienceYears,
                    department: data.department || data.Department,
                    phone: data.phone || data.Phone
                };
                return normalized;
            })
        );
    }

    // Auth
    register(user: any): Observable<any> {
        return this.http.post<any>(`${this.baseUrl}/auth/register`, user);
    }

    login(credentials: any): Observable<any> {
        return this.http.post<any>(`${this.baseUrl}/auth/login`, credentials);
    }

    // Skills
    getSkills(): Observable<Skill[]> {
        return this.http.get<any[]>(`${this.baseUrl}/skills`).pipe(
            map(data => data.map(item => ({
                skillId: item.skillId || item.SkillId,
                skillName: item.skillName || item.SkillName,
                category: item.category || item.Category
            })))
        );
    }

    getSkill(id: number): Observable<Skill> {
        return this.http.get<Skill>(`${this.baseUrl}/skills/${id}`);
    }

    createSkill(skill: Skill): Observable<Skill> {
        return this.http.post<any>(`${this.baseUrl}/skills`, skill).pipe(
            map(data => ({
                skillId: data.skillId || data.SkillId,
                skillName: data.skillName || data.SkillName,
                category: data.category || data.Category
            }))
        );
    }

    // Analytics
    getSkillDistribution(): Observable<Record<string, number>> {
        return this.http.get<Record<string, number>>(`${this.baseUrl}/analytics/distribution`);
    }

    getTopSkills(level: number): Observable<string[]> {
        return this.http.get<string[]>(`${this.baseUrl}/analytics/top-skills/${level}`);
    }

    getRecentInteractions(limit: number = 10): Observable<any[]> {
        return this.http.get<any[]>(`${this.baseUrl}/analytics/recent-interactions?limit=${limit}`);
    }

    logInteraction(skillId: number, skillName: string, type: string): Observable<void> {
        return this.http.post<void>(`${this.baseUrl}/analytics/log-interaction`, { skillId, skillName, type });
    }

    // User Skills
    getUserSkills(employeeId: number): Observable<UserSkill[]> {
        return this.http.get<any[]>(`${this.baseUrl}/user-skills/${employeeId}`).pipe(
            map(data => data.map(item => ({
                userSkillId: item.userSkillId || item.UserSkillId,
                employeeId: item.employeeId || item.EmployeeId,
                skillId: item.skillId || item.SkillId,
                proficiencyLevel: item.proficiencyLevel || item.ProficiencyLevel,
                experienceYears: item.experienceYears !== undefined ? item.experienceYears : (item.ExperienceYears || 0),
                lastUpdated: item.lastUpdated || item.LastUpdated,
                skill: item.skill || item.Skill ? {
                    skillId: (item.skill || item.Skill).skillId || (item.skill || item.Skill).SkillId,
                    skillName: (item.skill || item.Skill).skillName || (item.skill || item.Skill).SkillName,
                    category: (item.skill || item.Skill).category || (item.skill || item.Skill).Category
                } : undefined
            })))
        );
    }

    getAllUserSkills(): Observable<UserSkill[]> {
        return this.http.get<any[]>(`${this.baseUrl}/user-skills/all`).pipe(
            map(data => data.map(item => ({
                userSkillId: item.userSkillId || item.UserSkillId,
                employeeId: item.employeeId || item.EmployeeId,
                skillId: item.skillId || item.SkillId,
                proficiencyLevel: item.proficiencyLevel || item.ProficiencyLevel,
                experienceYears: item.experienceYears !== undefined ? item.experienceYears : (item.ExperienceYears || 0),
                lastUpdated: item.lastUpdated || item.LastUpdated,
                skill: item.skill || item.Skill ? {
                    skillId: (item.skill || item.Skill).skillId || (item.skill || item.Skill).SkillId,
                    skillName: (item.skill || item.Skill).skillName || (item.skill || item.Skill).SkillName,
                    category: (item.skill || item.Skill).category || (item.skill || item.Skill).Category
                } : undefined
            })))
        );
    }

    // Recommendations
    getRecommendations(employeeId: number): Observable<Recommendation[]> {
        const cached = this.recommendationCache.get(employeeId);
        if (cached) {
            return new Observable(observer => {
                observer.next(cached);
                observer.complete();
            });
        }

        return this.http.get<any[]>(`${this.baseUrl}/recommendations/${employeeId}`).pipe(
            map(data => data.map(item => ({
                courseName: item.courseName || item.CourseName,
                provider: item.provider || item.Provider,
                priority: item.priority || item.Priority as any,
                reason: item.reason || item.Reason,
                skillName: item.skillName || item.SkillName,
                skillId: item.skillId || item.SkillId
            }))),
            tap(recs => this.recommendationCache.set(employeeId, recs))
        );
    }

    addUserSkill(userSkill: UserSkill): Observable<UserSkill> {
        return this.http.post<UserSkill>(`${this.baseUrl}/user-skills`, userSkill);
    }

    updateUserSkill(id: number, userSkill: UserSkill): Observable<void> {
        return this.http.put<void>(`${this.baseUrl}/user-skills/${id}`, userSkill);
    }

    deleteUserSkill(id: number): Observable<void> {
        return this.http.delete<void>(`${this.baseUrl}/user-skills/${id}`);
    }

    getLearningProgress(employeeId: number): Observable<CourseRegistration[]> {
        return this.http.get<CourseRegistration[]>(`${this.baseUrl}/learningprogress/${employeeId}`);
    }

    // Course Management (Admin)
    getCourses(): Observable<Course[]> {
        return this.http.get<Course[]>(`${this.baseUrl}/courses`);
    }

    getCourseById(id: number): Observable<Course> {
        return this.http.get<Course>(`${this.baseUrl}/courses/${id}`);
    }

    createCourse(course: Partial<Course>): Observable<Course> {
        return this.http.post<Course>(`${this.baseUrl}/courses`, course);
    }

    updateCourse(id: number, course: Partial<Course>): Observable<void> {
        return this.http.put<void>(`${this.baseUrl}/courses/${id}`, course);
    }

    deleteCourse(id: number): Observable<void> {
        return this.http.delete<void>(`${this.baseUrl}/courses/${id}`);
    }

    // Enrollment (Employee)
    enrollInCourse(courseId: number, employeeId: number): Observable<CourseRegistration> {
        return this.http.post<CourseRegistration>(`${this.baseUrl}/learningprogress/enroll`, {
            courseId,
            employeeId
        });
    }

    updateRegistrationStatus(registrationId: number, status: string): Observable<void> {
        return this.http.patch<void>(`${this.baseUrl}/learningprogress/${registrationId}/status`, `"${status}"`, {
            headers: { 'Content-Type': 'application/json' }
        });
    }

    updateEmployee(id: number, employee: Employee): Observable<void> {
        return this.http.put<void>(`${this.baseUrl}/employees/${id}`, employee);
    }

    getAdminEmployees(): Observable<Employee[]> {
        return this.http.get<Employee[]>(`${this.baseUrl}/employees/admin-list`);
    }

    toggleEmployeeStatus(id: number): Observable<any> {
        return this.http.patch<any>(`${this.baseUrl}/employees/${id}/toggle-status`, {});
    }

    // User Profile
    getUserProfile(userId: number): Observable<UserProfile> {
        return this.http.get<UserProfile>(`${this.baseUrl}/user-profiles/${userId}`);
    }

    updateUserProfile(userId: number, profile: UserProfile): Observable<void> {
        return this.http.put<void>(`${this.baseUrl}/user-profiles/${userId}`, profile);
    }
}
