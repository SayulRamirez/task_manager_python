import { computed, inject, Injectable, signal } from "@angular/core";
import { ApiService } from "./api.service";
import { HttpHeaders, HttpParams } from "@angular/common/http";
import { Observable, tap, map, catchError, of, switchMap } from "rxjs";

export interface UserRegister {
    email: string;
    firstName: string;
    lastName: string;
    maternalSurname: string | undefined;
    phoneNumber: string;
    password: string;
}

export interface UserResponse {
    email: string;
    firstName: string;
    lastName: string;
    maternalSurname: string | undefined;
    phoneNumber: string;
    id: number;
}

export interface LoginRequest {
    username: string;
    password: string
}

export interface CheckSessionResponse {
  email: string;
  firstName: string;
  lastName: string;
  role: string;
}

@Injectable({ providedIn: "root" })
export class AuthService {
    private apiService = inject(ApiService);

    readonly currentUser = signal<CheckSessionResponse | null>(null);
    readonly isAuthenticated = computed(() => this.currentUser() !== null);
    
    private readonly authLogin = 'auth/login';
    private readonly authLogout = 'auth/logout';
    private readonly authRegister = 'auth/register';
    private readonly authMe = 'auth/me';

    login(credentials: LoginRequest) {
        const body = new HttpParams()
            .set('username', credentials.username)
            .set('password', credentials.password);

        const headers = new HttpHeaders({
            'Content-Type': 'application/x-www-form-urlencoded'
        });

        return this.apiService.post(this.authLogin, body.toString(), headers)
            .pipe(switchMap(() => this.me()));
    }

    logout() {
        return this.apiService.post(this.authLogout);
    }

    register(user: UserRegister) {
        return this.apiService.post<UserResponse>(this.authRegister, user);
    }

    me(): Observable<CheckSessionResponse> {
        return this.apiService
        .get<CheckSessionResponse>(this.authMe)
        .pipe(tap((user) => this.currentUser.set(user)));
    }

    checkSession(): Observable<boolean> {
        return this.me().pipe(
            map(() => true),
            catchError(() => {
                this.currentUser.set(null);
                return of(false);
            })
        );
    }
}