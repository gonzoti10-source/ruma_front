import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router'; // 1. IMPORTAR EL ROUTER
import { LoginServices } from '../../services/login/login-services';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
   import { InputTextModule } from 'primeng/inputtext';
   import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule, 
    ToastModule,
    InputTextModule,
    ButtonModule
  ],
  providers: [
    MessageService,          
    ConfirmationService      
  ],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {

  public usuario: string = "";
  public password: string = "";

  constructor(
    private loginServices: LoginServices, 
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
    private router: Router // 2. INYECTAR EL ROUTER AQUÍ
  ) {}

  // Funcion para iniciar sesion 
  iniciarSesion() {
    console.log("usuario: ", this.usuario);
    console.log("password: ", this.password);

    this.loginServices
      .inciarSesion(this.usuario, this.password)
      .subscribe({
        next: (success: any) => {
          console.log("respuesta: ", success);
          
          this.messageService.add({
            severity: 'success',
            summary: 'Sesión iniciada',
            detail: 'Bienvenido al sistema'
          });

          // 1. Guardar token y usuario
          localStorage.setItem('token_ruma', success.token);
          localStorage.setItem('usuario_ruma', JSON.stringify(success.usuario));

          // 2. Limpiar campos
          this.usuario = "";
          this.password = "";

          // 3. 🚀 REDIRIGIR DENTRO DE NEXT (cuando ya se guardó todo con éxito)
          this.router.navigate(['/home']);
        },
        error: (error) => {
          console.log("error al inciar Sesión: ", error);
          this.messageService.add({
            severity: 'error',
            summary: 'Error de autenticación',
            detail: 'Usuario o contraseña incorrectos'
          });
        }
      });
  }

  resetPOS() {
    this.usuario = '';
    this.password = '';
  }
}