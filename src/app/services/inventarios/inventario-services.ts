
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class InventarioServices {

  public headers: HttpHeaders;

  private readonly API_URL = 'http://localhost:4000/ruma/api/inventario';

  constructor(private http: HttpClient) {

    this.headers = new HttpHeaders({
      'Content-Type': 'application/json',
      Accept: 'application/json'
    });

  }

  // ==========================================
  // REGISTRAR MAQUINARIA
  // ==========================================

  /**
   * @description Registra una nueva maquinaria en el inventario.
   */

  public registrarMaquinaria(maquinaria: any) {

    console.log('Recibo la maquinaria para registrar:', maquinaria);

    return this.http.post(
      
      'http://localhost:4000/ruma/api/inventario/registrarMaquinaria',
      {
        maquinaria
      },
      {
        headers: this.headers
      }
    ).pipe(

      catchError((error) => {

        console.error('Error al registrar maquinaria:', error);

        return throwError(() => error);

      })

    );

  }

  // ==========================================
  // OBTENER MAQUINARIA
  // ==========================================

  /**
   * @description Obtiene todas las maquinarias registradas en la base de datos.
   */

  public obtenerMaquinaria() {

    console.log('Solicitando lista de maquinaria al servidor...');

    return this.http.get(
      `${this.API_URL}/obtenerMaquinaria`,
      {
        headers: this.headers
      }
    ).pipe(

      catchError((error) => {

        console.error('Error al obtener maquinaria:', error);

        return throwError(() => error);

      })

    );

  }

  // ==========================================
  // ACTUALIZAR MAQUINARIA
  // ==========================================

  /**
   * @description Actualiza la información de una maquinaria existente.
   */

  public actualizarMaquinaria(maquinaria: any) {

    console.log('Recibo la maquinaria para actualizar:', maquinaria);

    return this.http.post(
      `${this.API_URL}/actualizarMaquinaria`,
      {
        maquinaria
      },
      {
        headers: this.headers
      }
    ).pipe(

      catchError((error) => {

        console.error('Error al actualizar maquinaria:', error);

        return throwError(() => error);

      })

    );

  }

  // ==========================================
  // ELIMINAR MAQUINARIA
  // ==========================================

  /**
   * @description Elimina una maquinaria del inventario mediante su ID.
   */

  public eliminarMaquinaria(id: string) {

    console.log('Recibo el ID de la maquinaria para eliminar:', id);

    return this.http.post(
      `${this.API_URL}/eliminarMaquinaria`,
      {
        id
      },
      {
        headers: this.headers
      }
    ).pipe(

      catchError((error) => {

        console.error('Error al eliminar maquinaria:', error);

        return throwError(() => error);

      })

    );

  }

}
