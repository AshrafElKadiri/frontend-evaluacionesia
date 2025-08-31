import { HttpHeaders, HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AuthRequestDTO } from '../models/authrequestdto.model';
import { AuthResponseDTO } from '../models/authresponsedto.model';
import { StorageService } from './storage.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly HS_API_URL = 'http://localhost:8081/api';
  private headers = new HttpHeaders;
  
  constructor(
    private http: HttpClient,
    private storage: StorageService,
    ){}

  public login(credenciales: AuthRequestDTO): Observable<AuthResponseDTO> {
    this.headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this.http.post<AuthResponseDTO>(`${this.HS_API_URL}/auth/login`, credenciales, { headers: this.headers });
  }

  async isAuthenticated(): Promise<boolean> {
    const token = await this.storage.get('token');
    return !!token;
  }

  
}
