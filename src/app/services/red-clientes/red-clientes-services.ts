import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { catchError } from 'rxjs';


@Injectable({
  providedIn: 'root',
})
export class RedClientesServices {

    public headers: HttpHeaders;

  constructor(private http: HttpClient) {
    this.headers = new HttpHeaders({
      'Content-Type': 'application/json',
      Accept: 'application/json'
    });
  }


  /**
   * @description Realiza el registro de un usuario en el sistema
   */
  public registrarUsuario(usuario: any) {
    console.log("Recibo el ususario en el services: ", usuario);
    // Ya no necesitamos HttpParams porque los datos van en el body del POST
    return this.http.post(
      'http://localhost:4000/ruma/api/redClientes/registrarUsuario',
      {
        usuario
      },
      {
        headers: this.headers
      }
    ).pipe(
      catchError((error) => {
        console.log("error: ", error);
        throw error;
      })
    );
  }


  /**
   * @description Obtiene la lista de clientes/usuarios existentes de la base de datos
   */
  public obtenerClientes() {
    console.log("Solicitando lista de clientes al servidor...");
    
    return this.http.get(
      'http://localhost:4000/ruma/api/redClientes/obtenerClientes', // Ajusta la ruta de tu API según corresponda
      {
        headers: this.headers
      }
    ).pipe(
      catchError((error) => {
        console.log("Error al obtener los clientes: ", error);
        throw error;
      })
    );
  }

  /**
 * @description Actualiza la información de un usuario en el sistema
 */
public actualizarUsuario(usuario: any) {
  console.log('Recibo el usuario para actualizar:', usuario);

  return this.http.post(
    'http://localhost:4000/ruma/api/redClientes/actualizarUsuario',
    {
      usuario
    },
    {
      headers: this.headers
    }
  ).pipe(
    catchError((error) => {
      console.log('Error al actualizar usuario:', error);
      throw error;
    })
  );
}

/**
 * @description Elimina un usuario del sistema por su ID
 */
public eliminarUsuario(id: number) {
  console.log('Recibo el ID del usuario para eliminar:', id);

  return this.http.post(
    'http://localhost:4000/ruma/api/redClientes/eliminarUsuario',
    {
      id
    },
    {
      headers: this.headers
    }
  ).pipe(
    catchError((error) => {
      console.log('Error al eliminar usuario:', error);
      throw error;
    })
  );
}
}
