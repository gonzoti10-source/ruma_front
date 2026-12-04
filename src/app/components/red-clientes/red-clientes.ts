
import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RedClientesServices } from '../../services/red-clientes/red-clientes-services';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';

type LadoIne = 'frente' | 'reverso';

export interface Client {
  id: number;
  empresa: string;
  contacto: string;
  telefono: string;
  correo: string;
  rfc: string;
  ineFrente: string;
  ineReverso: string;
  usoCfdi: string;
  regimenFiscal: string;
  formaPago: 'PPD' | 'PUE';
  domicilioFiscal: {
    calle: string;
    colonia: string;
    municipio: string;
    estado: string;
    pais: string;
    codigoPostal: string;
  };
  estatus: 'ACTIVO' | 'PENDIENTE';
}

@Component({
  selector: 'app-red-clientes',
  standalone: true,
  imports: [CommonModule, FormsModule, ToastModule],
  providers: [MessageService],
  templateUrl: './red-clientes.html',
  styleUrl: './red-clientes.css'
})
export class RedClientes implements OnInit {
  constructor(
    private redClientesServices: RedClientesServices,
    private messageService: MessageService
  ) {}

  private readonly MAX_TAMANO_INE = 5 * 1024 * 1024;

  private readonly TIPOS_IMAGEN_PERMITIDOS = [
    'image/jpeg',
    'image/png',
    'image/webp'
  ];

  clients = signal<Client[]>([]);
  editingClientId = signal<number | null>(null);
  showForm = signal(false);

  // Búsqueda por nombre del contacto o nombre de la empresa.
  busquedaNombre = signal('');

  clientesFiltrados(): Client[] {
    const busqueda = this.busquedaNombre()
      .trim()
      .toLocaleLowerCase('es-MX');

    if (!busqueda) {
      return this.clients();
    }

    return this.clients().filter((cliente) => {
      const nombreContacto = (cliente.contacto ?? '')
        .toLocaleLowerCase('es-MX');

      const nombreEmpresa = (cliente.empresa ?? '')
        .toLocaleLowerCase('es-MX');

      return (
        nombreContacto.includes(busqueda) ||
        nombreEmpresa.includes(busqueda)
      );
    });
  }

  limpiarBusqueda(): void {
    this.busquedaNombre.set('');
  }

  // Estado del modal de eliminación.
  clientePorEliminar = signal<Client | null>(null);
  eliminando = signal(false);

  formModel = signal({
    empresa: '',
    contacto: '',
    telefono: '',
    correo: '',
    rfc: '',
    ineFrente: '',
    ineReverso: '',
    usoCfdi: 'G03',
    regimenFiscal: '601',
    formaPago: 'PPD' as 'PPD' | 'PUE',
    domicilio: {
      calle: '',
      colonia: '',
      municipio: '',
      estado: '',
      pais: 'México',
      codigoPostal: ''
    },
    estatus: 'ACTIVO' as 'ACTIVO' | 'PENDIENTE'
  });

  ngOnInit(): void {
    this.obtenerClientes();
  }

  private normalizarCliente(row: any): Client {
    return {
      id: Number(row.id),
      empresa: row.empresa ?? '',
      contacto: row.contacto ?? '',
      telefono: row.telefono ?? '',
      correo: row.correo ?? '',
      rfc: row.rfc ?? '',

      ineFrente: row.ine_frente ?? row.ineFrente ?? '',
      ineReverso: row.ine_reverso ?? row.ineReverso ?? '',

      usoCfdi: row.uso_cfdi ?? row.usoCfdi ?? '',
      regimenFiscal: row.regimen_fiscal ?? row.regimenFiscal ?? '',
      formaPago: row.forma_pago ?? row.formaPago ?? 'PPD',

      domicilioFiscal: {
        calle: row.domicilio_calle ?? row.domicilioFiscal?.calle ?? '',
        colonia: row.domicilio_colonia ?? row.domicilioFiscal?.colonia ?? '',
        municipio: row.domicilio_municipio ?? row.domicilioFiscal?.municipio ?? '',
        estado: row.domicilio_estado ?? row.domicilioFiscal?.estado ?? '',
        pais: row.domicilio_pais ?? row.domicilioFiscal?.pais ?? 'México',
        codigoPostal:
          row.domicilio_codigo_postal ??
          row.domicilioFiscal?.codigoPostal ??
          ''
      },

      estatus: row.estatus ?? 'ACTIVO'
    };
  }

  obtenerClientes(): void {
    this.redClientesServices.obtenerClientes().subscribe({
      next: (success: any) => {
        console.log('Usuarios obtenidos:', success);

        if (success?.ok && Array.isArray(success.rows)) {
          this.clients.set(
            success.rows.map((row: any) => this.normalizarCliente(row))
          );
        } else {
          this.messageService.add({
            severity: 'warn',
            summary: 'Aviso',
            detail: success?.mensaje ?? 'No se pudieron cargar los usuarios'
          });
        }
      },
      error: (error) => {
        console.error('Error al obtener usuarios:', error);

        this.messageService.add({
          severity: 'error',
          summary: 'Error al consultar usuarios',
          detail: 'No fue posible cargar los clientes'
        });
      }
    });
  }

  toggleForm(): void {
    if (this.editingClientId() !== null) return;

    if (this.showForm()) {
      this.resetForm();
      return;
    }

    this.limpiarCampos();
    this.showForm.set(true);
  }

  private limpiarCampos(): void {
    this.formModel.set({
      empresa: '',
      contacto: '',
      telefono: '',
      correo: '',
      rfc: '',
      ineFrente: '',
      ineReverso: '',
      usoCfdi: 'G03',
      regimenFiscal: '601',
      formaPago: 'PPD',
      domicilio: {
        calle: '',
        colonia: '',
        municipio: '',
        estado: '',
        pais: 'México',
        codigoPostal: ''
      },
      estatus: 'ACTIVO'
    });
  }

  /**
   * Lee la imagen seleccionada y la convierte en una Data URL Base64.
   */
  seleccionarFotoIne(event: Event, lado: LadoIne): void {
    const input = event.target as HTMLInputElement;
    const archivo = input.files?.[0];

    if (!archivo) return;

    if (!this.TIPOS_IMAGEN_PERMITIDOS.includes(archivo.type)) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Formato no válido',
        detail: 'Selecciona una imagen JPG, PNG o WEBP.'
      });

      input.value = '';
      return;
    }

    if (archivo.size > this.MAX_TAMANO_INE) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Imagen demasiado grande',
        detail: 'Cada fotografía de la INE debe pesar máximo 5 MB.'
      });

      input.value = '';
      return;
    }

    const lector = new FileReader();

    lector.onload = () => {
      if (typeof lector.result !== 'string') {
        this.messageService.add({
          severity: 'error',
          summary: 'Error al leer imagen',
          detail: 'No fue posible procesar la fotografía seleccionada.'
        });

        input.value = '';
        return;
      }

      const imagenBase64 = lector.result;

      this.formModel.update((actual) => ({
        ...actual,
        [lado === 'frente' ? 'ineFrente' : 'ineReverso']: imagenBase64
      }));

      input.value = '';
    };

    lector.onerror = () => {
      this.messageService.add({
        severity: 'error',
        summary: 'Error al leer imagen',
        detail: 'No fue posible abrir la fotografía. Intenta nuevamente.'
      });

      input.value = '';
    };

    lector.readAsDataURL(archivo);
  }

  quitarFotoIne(lado: LadoIne): void {
    this.formModel.update((actual) => ({
      ...actual,
      [lado === 'frente' ? 'ineFrente' : 'ineReverso']: ''
    }));
  }

  guardar(event: Event): void {
    event.preventDefault();

    const current = this.formModel();

    if (
      !current.empresa.trim() ||
      !current.contacto.trim() ||
      !current.rfc.trim()
    ) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Datos obligatorios',
        detail: 'La empresa, el contacto y el RFC son obligatorios.'
      });
      return;
    }

    const usuario: Client = {
      id: this.editingClientId() ?? 0,
      empresa: current.empresa.trim(),
      contacto: current.contacto.trim(),
      telefono: current.telefono.trim(),
      correo: current.correo.trim(),
      rfc: current.rfc.trim().toUpperCase(),
      ineFrente: current.ineFrente,
      ineReverso: current.ineReverso,
      usoCfdi: current.usoCfdi,
      regimenFiscal: current.regimenFiscal,
      formaPago: current.formaPago,
      domicilioFiscal: { ...current.domicilio },
      estatus: current.estatus
    };

    if (this.editingClientId() !== null) {
      this.actualizarUsuario(usuario);
      return;
    }

    this.redClientesServices.registrarUsuario(usuario).subscribe({
      next: (success: any) => {
        if (success?.ok === false) {
          this.messageService.add({
            severity: 'error',
            summary: 'No se pudo registrar',
            detail: success?.mensaje ?? 'Error al registrar el cliente.'
          });
          return;
        }

        this.messageService.add({
          severity: 'success',
          summary: 'Cliente registrado',
          detail: success?.mensaje ?? 'Cliente registrado correctamente.'
        });

        this.resetForm();
        this.obtenerClientes();
      },
      error: (error) => {
        console.error('Error al registrar usuario:', error);

        this.messageService.add({
          severity: 'error',
          summary: 'Error al registrar',
          detail:
            error?.error?.mensaje ??
            'Ocurrió un error en el servidor al registrar el cliente.'
        });
      }
    });
  }

  editar(client: Client): void {
    this.editingClientId.set(client.id);

    this.formModel.set({
      empresa: client.empresa ?? '',
      contacto: client.contacto ?? '',
      telefono: client.telefono ?? '',
      correo: client.correo ?? '',
      rfc: client.rfc ?? '',
      ineFrente: client.ineFrente ?? '',
      ineReverso: client.ineReverso ?? '',
      regimenFiscal: client.regimenFiscal ?? '601',
      usoCfdi: client.usoCfdi ?? 'G03',
      formaPago: client.formaPago ?? 'PPD',
      domicilio: {
        calle: client.domicilioFiscal?.calle ?? '',
        colonia: client.domicilioFiscal?.colonia ?? '',
        municipio: client.domicilioFiscal?.municipio ?? '',
        estado: client.domicilioFiscal?.estado ?? '',
        pais: client.domicilioFiscal?.pais ?? 'México',
        codigoPostal: client.domicilioFiscal?.codigoPostal ?? ''
      },
      estatus: client.estatus ?? 'ACTIVO'
    });

    this.showForm.set(true);
  }

  actualizarUsuario(usuario: Client): void {
    this.redClientesServices.actualizarUsuario(usuario).subscribe({
      next: (success: any) => {
        if (success?.ok) {
          this.messageService.add({
            severity: 'success',
            summary: 'Cliente actualizado',
            detail: success?.mensaje ?? 'El cliente se actualizó correctamente.'
          });

          this.resetForm();
          this.obtenerClientes();
        } else {
          this.messageService.add({
            severity: 'warn',
            summary: 'No se pudo actualizar',
            detail: success?.mensaje ?? 'No fue posible actualizar el cliente.'
          });
        }
      },
      error: (error) => {
        console.error('Error al actualizar cliente:', error);

        this.messageService.add({
          severity: 'error',
          summary: 'Error al actualizar',
          detail:
            error?.error?.mensaje ??
            'Ocurrió un error al intentar actualizar el cliente.'
        });
      }
    });
  }

  solicitarEliminar(cliente: Client): void {
    if (this.eliminando()) return;
    this.clientePorEliminar.set(cliente);
  }

  cancelarEliminar(): void {
    if (this.eliminando()) return;
    this.clientePorEliminar.set(null);
  }

  confirmarEliminar(): void {
    const cliente = this.clientePorEliminar();

    if (!cliente || this.eliminando()) return;

    this.eliminando.set(true);

    this.redClientesServices.eliminarUsuario(cliente.id).subscribe({
      next: (success: any) => {
        this.eliminando.set(false);

        if (success?.ok) {
          this.clientePorEliminar.set(null);

          this.messageService.add({
            severity: 'success',
            summary: 'Cliente eliminado',
            detail: success?.mensaje ?? 'El cliente se eliminó correctamente.'
          });

          this.obtenerClientes();
        } else {
          this.messageService.add({
            severity: 'warn',
            summary: 'No se pudo eliminar',
            detail: success?.mensaje ?? 'No fue posible eliminar el cliente.'
          });
        }
      },
      error: (error) => {
        this.eliminando.set(false);
        console.error('Error al eliminar cliente:', error);

        this.messageService.add({
          severity: 'error',
          summary: 'Error al eliminar',
          detail: 'Ocurrió un error al intentar eliminar el cliente.'
        });
      }
    });
  }

  resetForm(): void {
    this.editingClientId.set(null);
    this.limpiarCampos();
    this.showForm.set(false);
  }

  cerrarConEscape(event: KeyboardEvent): void {
    if (event.key !== 'Escape') return;

    if (this.clientePorEliminar() && !this.eliminando()) {
      this.cancelarEliminar();
      return;
    }

    if (this.showForm()) {
      this.resetForm();
    }
  }
}
