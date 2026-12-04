
import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';

import { GestionRentaServices } from '../../services/gestion-renta/gestion-renta-services';
import { RedClientesServices } from '../../services/red-clientes/red-clientes-services';
import { InventarioServices } from '../../services/inventarios/inventario-services';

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

export interface Maquinaria {
  id: string;
  nombre: string;
  imagen: string;
  ticketCompra: string;
  estatus: 'DISPONIBLE' | 'RENTADA' | 'MANTENIMIENTO' | 'DESCOMPUESTA';
  necesitaMantenimiento: boolean;
  notas: string;
}

export interface RentaEquipo {
  id: string;
  maquinariaNombre: string;
  clienteId: number;
  clienteEmpresa: string;
  fechaInicio: string;
  fechaFinal: string;
  cobroPorDia: number;
  estatusRenta: 'ACTIVO' | 'POR_VENCER' | 'VENCIDO';
  contratoFoto: string | null;
}

type NuevaRenta = Omit<RentaEquipo, 'id'>;
type FormModel = NuevaRenta;

@Component({
  selector: 'app-equipos-rentados',
  standalone: true,
  imports: [CommonModule, FormsModule, ToastModule],
  providers: [MessageService],
  templateUrl: './gestion-renta.html',
  styleUrl: './gestion-renta.css',
})
export class GestionRenta implements OnInit {

  constructor(
    private gestionRentaServices: GestionRentaServices,
    private messageService: MessageService,
    private redClientesServices: RedClientesServices,
    private inventarioServices: InventarioServices,
  ) {}

  // ==========================================
  // CLIENTES
  // ==========================================

  clients = signal<Client[]>([]);
  cargandoClientes = signal(false);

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
    this.cargandoClientes.set(true);

    this.redClientesServices.obtenerClientes().subscribe({
      next: (success: any) => {
        console.log('Clientes obtenidos:', success);

        if (success?.ok && Array.isArray(success.rows)) {
          this.clients.set(
            success.rows.map((row: any) => this.normalizarCliente(row))
          );
        } else {
          this.messageService.add({
            severity: 'warn',
            summary: 'Aviso',
            detail: success?.mensaje ?? 'No se pudieron cargar los clientes.'
          });
        }

        this.cargandoClientes.set(false);
      },

      error: (error: any) => {
        console.error('Error al obtener clientes:', error);

        this.messageService.add({
          severity: 'error',
          summary: 'Error al consultar clientes',
          detail: 'No fue posible cargar los clientes.'
        });

        this.cargandoClientes.set(false);
      }
    });
  }

  seleccionarCliente(clienteId: number | null): void {
    const cliente = this.clients().find(
      item => item.id === Number(clienteId)
    );

    this.formModel.update(current => ({
      ...current,
      clienteId: cliente?.id ?? 0,
      clienteEmpresa: cliente?.empresa ?? ''
    }));
  }

  // ==========================================
  // MAQUINARIA
  // ==========================================

  maquinariaList = signal<Maquinaria[]>([]);
  cargandoMaquinaria = signal(false);

  maquinariaDisponibleParaRenta = computed(() => {
    const maquinariaActual = this.formModel().maquinariaNombre;
    const editando = this.editingRentaId() !== null;

    return this.maquinariaList().filter(maquinaria => {
      const disponible = maquinaria.estatus === 'DISPONIBLE';

      const esMaquinariaActual =
        editando && maquinaria.nombre === maquinariaActual;

      return disponible || esMaquinariaActual;
    });
  });

  seleccionarMaquinaria(nombre: string): void {
    this.formModel.update(current => ({
      ...current,
      maquinariaNombre: nombre ?? ''
    }));
  }

  private normalizarMaquinaria(row: any): Maquinaria {
    return {
      id: String(row.id ?? ''),
      nombre: row.nombre ?? '',
      imagen: row.imagen ?? '',

      ticketCompra:
        row.ticket_compra ??
        row.ticketCompra ??
        '',

      estatus: String(
        row.estatus ?? 'DISPONIBLE'
      ).toUpperCase() as Maquinaria['estatus'],

      necesitaMantenimiento:
        row.necesita_mantenimiento === 1 ||
        row.necesita_mantenimiento === true ||
        row.necesitaMantenimiento === 1 ||
        row.necesitaMantenimiento === true ||
        row.necesita_mantenimiento === '1',

      notas: row.notas ?? ''
    };
  }

  obtenerMaquinaria(): void {
    this.cargandoMaquinaria.set(true);

    this.inventarioServices.obtenerMaquinaria().subscribe({
      next: (success: any) => {
        console.log('Maquinaria obtenida:', success);

        if (success?.ok && Array.isArray(success.rows)) {
          this.maquinariaList.set(
            success.rows.map((row: any) => this.normalizarMaquinaria(row))
          );
        } else {
          this.messageService.add({
            severity: 'warn',
            summary: 'Aviso',
            detail: success?.mensaje ?? 'No se pudo cargar el inventario.'
          });
        }

        this.cargandoMaquinaria.set(false);
      },

      error: (error: any) => {
        console.error('Error al obtener maquinaria:', error);

        this.messageService.add({
          severity: 'error',
          summary: 'Error al consultar inventario',
          detail: 'No fue posible cargar la maquinaria.'
        });

        this.cargandoMaquinaria.set(false);
      }
    });
  }

  // ==========================================
  // ESTADOS DEL COMPONENTE
  // ==========================================

  rentasList = signal<RentaEquipo[]>([]);
  editingRentaId = signal<string | null>(null);
  filtroActivo = signal<string>('TODOS');

  cargando = signal(false);
  guardando = signal(false);
  eliminando = signal(false);

  // Renta que se está intentando eliminar.
  rentaPendienteEliminar = signal<RentaEquipo | null>(null);

  // ==========================================
  // MODELO DEL FORMULARIO
  // ==========================================

  formModel = signal<FormModel>({
    maquinariaNombre: '',
    clienteId: 0,
    clienteEmpresa: '',
    fechaInicio: '',
    fechaFinal: '',
    cobroPorDia: 0,
    estatusRenta: 'ACTIVO',
    contratoFoto: null
  });

  // ==========================================
  // FOTOGRAFÍA DEL CONTRATO
  // ==========================================

  seleccionarFotoContrato(event: Event): void {
    const input = event.target as HTMLInputElement;
    const archivo = input.files?.[0];

    if (!archivo) {
      return;
    }

    if (!archivo.type.startsWith('image/')) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Archivo no válido',
        detail: 'Selecciona una imagen para el contrato.'
      });

      input.value = '';
      return;
    }

    const MAX_SIZE = 5 * 1024 * 1024;

    if (archivo.size > MAX_SIZE) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Imagen demasiado grande',
        detail: 'La fotografía no debe superar los 5 MB.'
      });

      input.value = '';
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const resultado = reader.result;

      if (typeof resultado === 'string') {
        this.formModel.update(current => ({
          ...current,
          contratoFoto: resultado
        }));

        this.messageService.add({
          severity: 'success',
          summary: 'Fotografía cargada',
          detail: 'La fotografía del contrato está lista para guardarse.'
        });
      }
    };

    reader.onerror = () => {
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'No fue posible leer la fotografía.'
      });
    };

    reader.readAsDataURL(archivo);
  }

  quitarFotoContrato(): void {
    this.formModel.update(current => ({
      ...current,
      contratoFoto: null
    }));

    const input = document.getElementById(
      'fotoContrato'
    ) as HTMLInputElement | null;

    if (input) {
      input.value = '';
    }
  }

  // ==========================================
  // LISTA FILTRADA
  // ==========================================

  rentasFiltradas = computed(() => {
    const filtro = this.filtroActivo();
    const lista = this.rentasList();

    if (filtro === 'TODOS') {
      return lista;
    }

    return lista.filter(
      renta => renta.estatusRenta === filtro
    );
  });

  filtrarPor(estatus: string): void {
    this.filtroActivo.set(estatus);
  }

  // ==========================================
  // INICIALIZACIÓN
  // ==========================================

  ngOnInit(): void {
    this.obtenerRentas();
    this.obtenerClientes();
    this.obtenerMaquinaria();
  }

  // ==========================================
  // NORMALIZAR RENTAS DEL BACKEND
  // ==========================================

  private normalizarRenta(row: any): RentaEquipo {
    return {
      id: String(row.id ?? ''),

      maquinariaNombre:
        row.maquinaria_nombre ??
        row.maquinariaNombre ??
        '',

      clienteId: Number(
        row.cliente_id ??
        row.clienteId ??
        0
      ),

      clienteEmpresa:
        row.cliente_empresa ??
        row.clienteEmpresa ??
        '',

      fechaInicio: this.normalizarFecha(
        row.fecha_inicio ?? row.fechaInicio
      ),

      fechaFinal: this.normalizarFecha(
        row.fecha_final ?? row.fechaFinal
      ),

      cobroPorDia: Number(
        row.cobro_por_dia ??
        row.cobroPorDia ??
        0
      ),

      estatusRenta:
        row.estatus_renta ??
        row.estatusRenta ??
        'ACTIVO',

      contratoFoto:
        row.contrato_foto ??
        row.contratoFoto ??
        null
    };
  }

  private normalizarFecha(fecha: any): string {
    if (!fecha) {
      return '';
    }

    if (typeof fecha === 'string') {
      return fecha.substring(0, 10);
    }

    const date = new Date(fecha);

    if (Number.isNaN(date.getTime())) {
      return '';
    }

    return [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, '0'),
      String(date.getDate()).padStart(2, '0')
    ].join('-');
  }

  // ==========================================
  // OBTENER RENTAS
  // ==========================================

  obtenerRentas(): void {
    this.cargando.set(true);

    this.gestionRentaServices.obtenerRentas().subscribe({
      next: (success: any) => {
        console.log('Rentas obtenidas:', success);

        if (success?.ok && Array.isArray(success.rows)) {
          this.rentasList.set(
            success.rows.map((row: any) => this.normalizarRenta(row))
          );
        } else {
          this.messageService.add({
            severity: 'warn',
            summary: 'Aviso',
            detail: success?.mensaje ?? 'No se pudieron cargar las rentas.'
          });
        }

        this.cargando.set(false);
      },

      error: (error: any) => {
        console.error('Error al obtener rentas:', error);

        this.messageService.add({
          severity: 'error',
          summary: 'Error al consultar rentas',
          detail: error.error?.mensaje ?? 'No fue posible cargar las rentas.'
        });

        this.cargando.set(false);
      }
    });
  }

  // ==========================================
  // GUARDAR O ACTUALIZAR RENTA
  // ==========================================

  guardarRenta(event: Event): void {
    event.preventDefault();

    if (this.guardando() || this.eliminando()) {
      return;
    }

    const current = this.formModel();

    const maquinariaValida = this.maquinariaDisponibleParaRenta().some(
      maquinaria => maquinaria.nombre === current.maquinariaNombre
    );

    if (!current.maquinariaNombre || !maquinariaValida) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Selecciona una maquinaria',
        detail: 'Selecciona una maquinaria válida del inventario.'
      });
      return;
    }

    if (
      !current.clienteId ||
      !current.clienteEmpresa.trim() ||
      !current.fechaInicio ||
      !current.fechaFinal ||
      current.cobroPorDia <= 0
    ) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Datos obligatorios',
        detail: 'Completa la maquinaria, cliente, fechas y cobro diario.'
      });
      return;
    }

    if (current.fechaFinal < current.fechaInicio) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Fechas incorrectas',
        detail: 'La fecha final no puede ser anterior a la fecha de inicio.'
      });
      return;
    }

    const renta: NuevaRenta = {
      maquinariaNombre: current.maquinariaNombre.trim(),
      clienteId: current.clienteId,
      clienteEmpresa: current.clienteEmpresa.trim(),
      fechaInicio: current.fechaInicio,
      fechaFinal: current.fechaFinal,
      cobroPorDia: Number(current.cobroPorDia),
      estatusRenta: current.estatusRenta,
      contratoFoto: current.contratoFoto
    };

    this.guardando.set(true);

    if (this.editingRentaId() !== null) {
      const rentaActualizar: RentaEquipo = {
        id: this.editingRentaId()!,
        ...renta
      };

      this.gestionRentaServices.actualizarRenta(rentaActualizar).subscribe({
        next: (success: any) => {
          console.log('Renta actualizada:', success);

          if (success?.ok) {
            this.messageService.add({
              severity: 'success',
              summary: 'Renta actualizada',
              detail: success?.mensaje ?? 'La renta se actualizó correctamente.'
            });

            this.resetForm();
            this.obtenerRentas();
          } else {
            this.messageService.add({
              severity: 'warn',
              summary: 'Aviso',
              detail: success?.mensaje ?? 'No fue posible actualizar la renta.'
            });
          }

          this.guardando.set(false);
        },

        error: (error: any) => {
          console.error('Error al actualizar renta:', error);

          this.messageService.add({
            severity: 'error',
            summary: 'Error al actualizar',
            detail: error.error?.mensaje ?? 'No fue posible actualizar la renta.'
          });

          this.guardando.set(false);
        }
      });

    } else {
      this.gestionRentaServices.registrarRenta(renta).subscribe({
        next: (success: any) => {
          console.log('Renta registrada:', success);

          if (success?.ok) {
            this.messageService.add({
              severity: 'success',
              summary: 'Registro exitoso',
              detail: success?.mensaje ?? 'La renta se registró correctamente.'
            });

            this.resetForm();
            this.obtenerRentas();
          } else {
            this.messageService.add({
              severity: 'warn',
              summary: 'Aviso',
              detail: success?.mensaje ?? 'No fue posible registrar la renta.'
            });
          }

          this.guardando.set(false);
        },

        error: (error: any) => {
          console.error('Error al registrar renta:', error);

          this.messageService.add({
            severity: 'error',
            summary: 'Error al registrar',
            detail: error.error?.mensaje ?? 'No fue posible registrar la renta.'
          });

          this.guardando.set(false);
        }
      });
    }
  }

  // ==========================================
  // EDITAR RENTA
  // ==========================================

  editarRenta(item: RentaEquipo): void {
    if (this.guardando() || this.eliminando()) {
      return;
    }

    this.editingRentaId.set(item.id);

    this.formModel.set({
      maquinariaNombre: item.maquinariaNombre,
      clienteId: item.clienteId,
      clienteEmpresa: item.clienteEmpresa,
      fechaInicio: item.fechaInicio,
      fechaFinal: item.fechaFinal,
      cobroPorDia: item.cobroPorDia,
      estatusRenta: item.estatusRenta,
      contratoFoto: item.contratoFoto
    });
  }

  // ==========================================
  // SOLICITAR ELIMINACIÓN
  // ==========================================

  solicitarEliminarRenta(item: RentaEquipo): void {
    if (this.eliminando() || this.guardando()) {
      return;
    }

    this.rentaPendienteEliminar.set(item);
  }

  // ==========================================
  // CANCELAR ELIMINACIÓN
  // ==========================================

  cancelarEliminarRenta(): void {
    if (this.eliminando()) {
      return;
    }

    this.rentaPendienteEliminar.set(null);
  }

  // ==========================================
  // CONFIRMAR Y ELIMINAR RENTA
  // ==========================================

  confirmarEliminarRenta(): void {
    const renta = this.rentaPendienteEliminar();

    if (!renta || this.eliminando() || this.guardando()) {
      return;
    }

    this.eliminando.set(true);

    this.gestionRentaServices.eliminarRenta(renta.id).subscribe({
      next: (success: any) => {
        console.log('Respuesta al eliminar renta:', success);

        if (success?.ok) {
          this.rentasList.update(lista =>
            lista.filter(item => item.id !== renta.id)
          );

          if (this.editingRentaId() === renta.id) {
            this.resetForm();
          }

          this.rentaPendienteEliminar.set(null);

          this.messageService.add({
            severity: 'success',
            summary: 'Contrato eliminado',
            detail: success?.mensaje ?? 'La renta se eliminó correctamente.'
          });
        } else {
          this.messageService.add({
            severity: 'warn',
            summary: 'No se pudo eliminar',
            detail: success?.mensaje ?? 'No fue posible eliminar la renta.'
          });
        }

        this.eliminando.set(false);
      },

      error: (error: any) => {
        console.error('Error al eliminar renta:', error);

        this.messageService.add({
          severity: 'error',
          summary: 'Error al eliminar',
          detail: error.error?.mensaje ?? 'No fue posible eliminar la renta.'
        });

        this.eliminando.set(false);
      }
    });
  }

  // ==========================================
  // REINICIAR FORMULARIO
  // ==========================================

  resetForm(): void {
    this.editingRentaId.set(null);

    this.formModel.set({
      maquinariaNombre: '',
      clienteId: 0,
      clienteEmpresa: '',
      fechaInicio: '',
      fechaFinal: '',
      cobroPorDia: 0,
      estatusRenta: 'ACTIVO',
      contratoFoto: null
    });

    const input = document.getElementById(
      'fotoContrato'
    ) as HTMLInputElement | null;

    if (input) {
      input.value = '';
    }
  }
}
