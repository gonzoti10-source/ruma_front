import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class LoginServices {
  public headers: HttpHeaders;

  constructor(private http: HttpClient) {
    this.headers = new HttpHeaders({
      'Content-Type': 'application/json',
      Accept: 'application/json'
    });
  }

  /**
   * @description Realiza la autenticación del usuario enviando credenciales al servidor via POST
   */
  public inciarSesion(usuario: string, password: string) {
    console.log("Usuario en services : ", usuario);
    console.log("Password en services : ", password);

    // Ya no necesitamos HttpParams porque los datos van en el body del POST
    return this.http.post(
      'http://localhost:4000/ruma/api/login/iniciarSesion',
      {
        usuario,
        password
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
}