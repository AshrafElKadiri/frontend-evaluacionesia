import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ParametroResponseDTO } from '../models/parametroresponsedto.model';
import { ParametroRequestDTO } from '../models/parametrorequestdto.model';

@Injectable({
  providedIn: 'root'
})
export class ParametroService {

  private readonly HS_API_URL = 'http://localhost:8081/api';
  private headers = new HttpHeaders;
  
  constructor(
    private http: HttpClient){}

  public obtenerTodosParametro(token: string, page: number, size: number): Observable<ParametroResponseDTO[]> {
    this.headers = new HttpHeaders({ 'Authorization': token });
    return this.http.get<ParametroResponseDTO[]>(`${this.HS_API_URL}/Parametro/ObtenerParametros?page=${page}&size=${size}`, { headers: this.headers });
  }

  public obtenerParametroPorId(token: string, idParametro: number): Observable<ParametroResponseDTO> {
    this.headers = new HttpHeaders({ 'Authorization': token });
    return this.http.get<ParametroResponseDTO>(`${this.HS_API_URL}/Parametro/ObtenerParametroPorId/${idParametro}`, { headers: this.headers });
  }

  public obtenerParametrosPorIdEvaluacion(token: string, idEvaluacion: number): Observable<ParametroResponseDTO> {
    this.headers = new HttpHeaders({ 'Authorization': token });
    return this.http.get<ParametroResponseDTO>(`${this.HS_API_URL}/Parametro/ObtenerParametroPorEvaluacionId/${idEvaluacion}`, { headers: this.headers });
  }

  public eliminarParametro(token: string, idParametro: number): Observable<any> {
    this.headers = new HttpHeaders({ 'Authorization': token });
    return this.http.delete<any>(`${this.HS_API_URL}/Parametro/EliminarParametro/${idParametro}`, { headers: this.headers });
  }

  public crearParametro(token:string, parametro: ParametroRequestDTO ): Observable<ParametroResponseDTO>{
    this.headers = new HttpHeaders({ 'Authorization': token, 'Content-Type': 'application/json' });
    return this.http.post<ParametroResponseDTO>(`${this.HS_API_URL}/Parametro/GuardarParametro`, parametro, {headers: this.headers});
  }

  public actualizarParametro(token:string, idParametro:number, parametro: ParametroRequestDTO): Observable<ParametroResponseDTO>{
    this.headers = new HttpHeaders({ 'Authorization': token, 'Content-Type': 'application/json' });
    return this.http.put<ParametroResponseDTO>(`${this.HS_API_URL}/Parametro/ActualizarParametro/${idParametro}`, parametro, {headers: this.headers});
  }
}
