import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class EmailService {

    private readonly HS_API_URL = 'http://localhost:8081/api';
    private headers = new HttpHeaders;
    
    constructor(
      private http: HttpClient){}
  
    public enviarEmail(token: string, to: string, subject: string, body: string, pdfFile?: File): Observable<any> { 
      this.headers = new HttpHeaders({ 'Authorization': token });
      
      const formData = new FormData();
      formData.append('to', to);
      formData.append('subject', subject);
      formData.append('body', body);

      if (pdfFile) {
        formData.append('pdf', pdfFile, pdfFile.name);
      }

      return this.http.post(`${this.HS_API_URL}/email/send`, formData, { headers: this.headers });
    }
}
