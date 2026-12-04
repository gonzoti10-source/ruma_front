
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { RentaEquipo } from '../../components/gestion-renta/gestion-renta';

@Injectable({
  providedIn: 'root',
})
export class GestionRentaServices {

  private readonly API_URL =
    'http://localhost:4000/ruma/api/gestion-renta';

  private readonly headers = new HttpHeaders({
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  });

  constructor(private http: HttpClient) {}

  // ==========================================
  // OBTENER TODAS LAS RENTAS
  // ==========================================

  obtenerRentas(): Observable<any> {
    return this.http.get<any>(
      `${this.API_URL}/obtenerRentas`,
      { headers: this.headers }
    ).pipe(
      catchError(error => {
        console.error('Error en obtenerRentas:', error);
        return throwError(() => error);
      })
    );
  }

  // ==========================================
  // REGISTRAR NUEVA RENTA
  // ==========================================

  registrarRenta(renta: Omit<RentaEquipo, 'id'>): Observable<any> {
    console.log('Renta recibida en el servicio:', renta);

    return this.http.post<any>(
      `${this.API_URL}/registrarRenta`,
      { renta },
      { headers: this.headers }
    ).pipe(
      catchError(error => {
        console.error('Error en registrarRenta:', error);
        return throwError(() => error);
      })
    );
  }

  // ==========================================
  // ACTUALIZAR RENTA
  // ==========================================

  actualizarRenta(renta: RentaEquipo): Observable<any> {
    console.log('Renta a actualizar en el servicio:', renta);

    return this.http.post<any>(
      `${this.API_URL}/actualizarRenta`,
      { renta },
      { headers: this.headers }
    ).pipe(
      catchError(error => {
        console.error('Error en actualizarRenta:', error);
        return throwError(() => error);
      })
    );
  }

  // ==========================================
  // ELIMINAR RENTA
  // ==========================================

  eliminarRenta(id: string): Observable<any> {
    return this.http.delete<any>(
      `${this.API_URL}/eliminarRenta/${id}`,
      { headers: this.headers }
    ).pipe(
      catchError(error => {
        console.error('Error en eliminarRenta:', error);
        return throwError(() => error);
      })
    );
  }
}
