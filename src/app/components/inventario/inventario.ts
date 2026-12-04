
import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { InventarioServices } from '../../services/inventarios/inventario-services';

export interface Maquinaria {
  id: string;
  nombre: string;
  imagen: string;
  ticketCompra: string;
  estatus: 'DISPONIBLE' | 'RENTADA' | 'MANTENIMIENTO' | 'DESCOMPUESTA';
  necesitaMantenimiento: boolean;
  notas: string;
}

type NuevaMaquinaria = {
  nombre: string;
  imagen: string;
  ticketCompra: string;
  estatus: 'DISPONIBLE' | 'RENTADA' | 'MANTENIMIENTO' | 'DESCOMPUESTA';
  necesitaMantenimiento: boolean;
  notas: string;
};

type FormModel = NuevaMaquinaria;

@Component({
  selector: 'app-inventario',
  standalone: true,
  imports: [CommonModule, FormsModule, ToastModule],
  providers: [MessageService],
  templateUrl: './inventario.html',
  styleUrl: './inventario.css',
})
export class Inventario implements OnInit {

  constructor(
    private inventarioServices: InventarioServices,
    private messageService: MessageService
  ) {}

  // ==========================================
  // ESTADOS DEL COMPONENTE
  // ==========================================

  maquinariaList = signal<Maquinaria[]>([]);

  editingEquipoId = signal<string | null>(null);

  filtroActivo = signal<string>('TODOS');

  showForm = signal(false);

  cargando = signal(false);

  guardando = signal(false);

  eliminando = signal(false);

  // ==========================================
  // ESTADOS DEL MODAL DE ELIMINACIÓN
  // ==========================================

  mostrarConfirmacionEliminar = signal(false);

  equipoAEliminar = signal<Maquinaria | null>(null);

  // ==========================================
  // MODELO DEL FORMULARIO
  // ==========================================

  formModel = signal<FormModel>({
    nombre: '',
    imagen: '',
    ticketCompra: '',
    estatus: 'DISPONIBLE',
    necesitaMantenimiento: false,
    notas: ''
  });

  // ==========================================
  // ACTUALIZAR CAMPOS DEL FORMULARIO
  // ==========================================

  actualizarCampo<K extends keyof FormModel>(
    campo: K,
    valor: FormModel[K]
  ): void {

    this.formModel.update(actual => ({
      ...actual,
      [campo]: valor
    }));

  }

  // ==========================================
  // CARGAR FOTOGRAFÍAS
  // ==========================================

  cargarImagen(
    event: Event,
    campo: 'imagen' | 'ticketCompra'
  ): void {

    const input = event.target as HTMLInputElement;
    const archivo = input.files?.[0];

    if (!archivo) {
      return;
    }

    if (!archivo.type.startsWith('image/')) {

      this.messageService.add({
        severity: 'warn',
        summary: 'Archivo no válido',
        detail: 'Selecciona un archivo de imagen.'
      });

      input.value = '';
      return;

    }

    const maxSize = 5 * 1024 * 1024;

    if (archivo.size > maxSize) {

      this.messageService.add({
        severity: 'warn',
        summary: 'Imagen demasiado grande',
        detail: 'La imagen no debe superar los 5 MB.'
      });

      input.value = '';
      return;

    }

    const reader = new FileReader();

    reader.onload = () => {

      const resultado = reader.result;

      if (typeof resultado === 'string') {

        this.formModel.update(actual => ({
          ...actual,
          [campo]: resultado
        }));

        this.messageService.add({
          severity: 'success',
          summary: 'Imagen cargada',
          detail: campo === 'imagen'
            ? 'La fotografía de la maquinaria se cargó correctamente.'
            : 'La fotografía del ticket se cargó correctamente.'
        });

      }

    };

    reader.onerror = () => {

      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'No se pudo leer la imagen seleccionada.'
      });

    };

    reader.readAsDataURL(archivo);

  }

  // ==========================================
  // ELIMINAR FOTOGRAFÍA DEL FORMULARIO
  // ==========================================

  quitarImagen(campo: 'imagen' | 'ticketCompra'): void {
    this.actualizarCampo(campo, '');
  }

  // ==========================================
  // FILTRADO DE MAQUINARIA
  // ==========================================

  maquinariaFiltrada = computed(() => {

    const filtro = this.filtroActivo();
    const lista = this.maquinariaList();

    if (filtro === 'TODOS') {
      return lista;
    }

    return lista.filter(item => item.estatus === filtro);

  });

  filtrarPor(estatus: string): void {
    this.filtroActivo.set(estatus);
  }

  // ==========================================
  // INICIALIZACIÓN
  // ==========================================

  ngOnInit(): void {
    this.obtenerMaquinaria();
  }

  // ==========================================
  // NORMALIZAR DATOS DEL BACKEND
  // ==========================================

  private normalizarMaquinaria(row: any): Maquinaria {

    return {
      id: String(row.id ?? ''),
      nombre: row.nombre ?? '',
      imagen: row.imagen ?? '',

      ticketCompra:
        row.ticket_compra ??
        row.ticketCompra ??
        '',

      estatus: row.estatus ?? 'DISPONIBLE',

      necesitaMantenimiento:
        row.necesita_mantenimiento === 1 ||
        row.necesita_mantenimiento === true ||
        row.necesitaMantenimiento === 1 ||
        row.necesitaMantenimiento === true ||
        row.necesita_mantenimiento === '1',

      notas: row.notas ?? ''
    };

  }

  // ==========================================
  // OBTENER MAQUINARIA
  // ==========================================

  obtenerMaquinaria(): void {

    this.cargando.set(true);

    this.inventarioServices.obtenerMaquinaria().subscribe({

      next: (success: any) => {

        console.log('Maquinaria obtenida:', success);

        if (success?.ok && Array.isArray(success.rows)) {

          this.maquinariaList.set(
            success.rows.map((row: any) =>
              this.normalizarMaquinaria(row)
            )
          );

        } else {

          this.messageService.add({
            severity: 'warn',
            summary: 'Aviso',
            detail: success?.mensaje ?? 'No se pudo cargar el inventario.'
          });

        }

        this.cargando.set(false);

      },

      error: (error: any) => {

        console.error('Error al obtener maquinaria:', error);

        this.messageService.add({
          severity: 'error',
          summary: 'Error al consultar inventario',
          detail: 'No fue posible cargar la maquinaria.'
        });

        this.cargando.set(false);

      }

    });

  }

  // ==========================================
  // ABRIR / CERRAR FORMULARIO
  // ==========================================

  toggleForm(): void {

    if (this.editingEquipoId() !== null) {
      return;
    }

    if (this.showForm()) {

      this.resetForm();
      this.showForm.set(false);
      return;

    }

    this.resetForm();
    this.showForm.set(true);

  }

  // ==========================================
  // GUARDAR NUEVA MAQUINARIA O ACTUALIZAR
  // ==========================================

  guardarMaquinaria(event: Event): void {

    event.preventDefault();

    if (this.guardando()) {
      return;
    }

    const current = this.formModel();

    if (!current.nombre.trim()) {

      this.messageService.add({
        severity: 'warn',
        summary: 'Datos obligatorios',
        detail: 'El nombre de la maquinaria es obligatorio.'
      });

      return;

    }

    const maquinaria: NuevaMaquinaria = {

      nombre: current.nombre.trim(),
      imagen: current.imagen,
      ticketCompra: current.ticketCompra,
      estatus: current.estatus,
      necesitaMantenimiento: current.necesitaMantenimiento,
      notas: current.notas.trim()

    };

    this.guardando.set(true);

    // ======================================
    // ACTUALIZAR MAQUINARIA EXISTENTE
    // ======================================

    if (this.editingEquipoId() !== null) {

      const maquinariaActualizar: Maquinaria = {
        id: this.editingEquipoId()!,
        ...maquinaria
      };

      this.inventarioServices.actualizarMaquinaria(maquinariaActualizar).subscribe({

        next: (success: any) => {

          console.log('Maquinaria actualizada:', success);

          if (success?.ok) {

            this.messageService.add({
              severity: 'success',
              summary: 'Maquinaria actualizada',
              detail: success?.mensaje ?? 'Los datos se actualizaron correctamente.'
            });

            this.resetForm();
            this.obtenerMaquinaria();

          } else {

            this.messageService.add({
              severity: 'warn',
              summary: 'Aviso',
              detail: success?.mensaje ?? 'No fue posible actualizar la maquinaria.'
            });

          }

          this.guardando.set(false);

        },

        error: (error: any) => {

          console.error('Error al actualizar maquinaria:', error);

          this.messageService.add({
            severity: 'error',
            summary: 'Error al actualizar',
            detail: error.error?.mensaje ?? 'No fue posible actualizar la maquinaria.'
          });

          this.guardando.set(false);

        }

      });

    } else {

      // ======================================
      // REGISTRAR NUEVA MAQUINARIA
      // ======================================

      console.log('Maquinaria a registrar (sin ID):', maquinaria);

      this.inventarioServices.registrarMaquinaria(maquinaria).subscribe({

        next: (success: any) => {

          console.log('Maquinaria registrada:', success);

          if (success?.ok) {

            this.messageService.add({
              severity: 'success',
              summary: 'Registro exitoso',
              detail: success?.mensaje ?? 'La maquinaria se registró correctamente.'
            });

            this.resetForm();
            this.obtenerMaquinaria();

          } else {

            this.messageService.add({
              severity: 'warn',
              summary: 'Aviso',
              detail: success?.mensaje ?? 'No fue posible registrar la maquinaria.'
            });

          }

          this.guardando.set(false);

        },

        error: (error: any) => {

          console.error('Error al registrar maquinaria:', error);

          this.messageService.add({
            severity: 'error',
            summary: 'Error al registrar',
            detail: error.error?.mensaje ?? 'No fue posible registrar la maquinaria.'
          });

          this.guardando.set(false);

        }

      });

    }

  }

  // ==========================================
  // EDITAR MAQUINARIA
  // ==========================================

  editarEquipo(item: Maquinaria): void {

    if (this.guardando() || this.eliminando()) {
      return;
    }

    this.editingEquipoId.set(item.id);

    this.formModel.set({

      nombre: item.nombre,
      imagen: item.imagen,
      ticketCompra: item.ticketCompra,
      estatus: item.estatus,
      necesitaMantenimiento: item.necesitaMantenimiento,
      notas: item.notas

    });

    this.showForm.set(true);

  }

  // ==========================================
  // ABRIR CONFIRMACIÓN DE ELIMINACIÓN
  // ==========================================

  confirmarEliminacion(item: Maquinaria): void {

    if (this.eliminando() || this.guardando()) {
      return;
    }

    this.equipoAEliminar.set(item);
    this.mostrarConfirmacionEliminar.set(true);

  }

  // ==========================================
  // CANCELAR ELIMINACIÓN
  // ==========================================

  cancelarEliminacion(): void {

    if (this.eliminando()) {
      return;
    }

    this.mostrarConfirmacionEliminar.set(false);
    this.equipoAEliminar.set(null);

  }

  // ==========================================
  // CERRAR MODAL DE ELIMINACIÓN
  // ==========================================

  private cerrarModalEliminacion(): void {

    this.eliminando.set(false);
    this.mostrarConfirmacionEliminar.set(false);
    this.equipoAEliminar.set(null);

  }

  // ==========================================
  // CONFIRMAR Y EJECUTAR ELIMINACIÓN
  // ==========================================

  eliminarEquipoConfirmado(): void {

    const equipo = this.equipoAEliminar();

    if (!equipo || this.eliminando()) {
      return;
    }

    this.eliminando.set(true);

    this.inventarioServices.eliminarMaquinaria(equipo.id).subscribe({

      next: (success: any) => {

        console.log('Respuesta al eliminar maquinaria:', success);

        if (success?.ok) {

          this.maquinariaList.update(lista =>
            lista.filter(item => item.id !== equipo.id)
          );

          if (this.editingEquipoId() === equipo.id) {
            this.resetForm();
          }

          this.messageService.add({
            severity: 'success',
            summary: 'Maquinaria eliminada',
            detail: success?.mensaje ??
              `${equipo.nombre} fue eliminada del inventario.`
          });

        } else {

          this.messageService.add({
            severity: 'warn',
            summary: 'No se pudo eliminar',
            detail: success?.mensaje ??
              'No fue posible eliminar la maquinaria.'
          });

        }

        // CERRAR MODAL INDEPENDIENTEMENTE DEL RESULTADO
        this.cerrarModalEliminacion();

      },

      error: (error: any) => {

        console.error('Error al eliminar maquinaria:', error);

        this.messageService.add({
          severity: 'error',
          summary: 'Error al eliminar',
          detail: error.error?.mensaje ??
            'No fue posible eliminar la maquinaria.'
        });

        // CERRAR MODAL TAMBIÉN CUANDO HAY ERROR HTTP
        this.cerrarModalEliminacion();

      }

    });

  }

  // ==========================================
  // REINICIAR FORMULARIO
  // ==========================================

  resetForm(): void {

    this.editingEquipoId.set(null);

    this.formModel.set({

      nombre: '',
      imagen: '',
      ticketCompra: '',
      estatus: 'DISPONIBLE',
      necesitaMantenimiento: false,
      notas: ''

    });

    this.showForm.set(false);

  }

}
