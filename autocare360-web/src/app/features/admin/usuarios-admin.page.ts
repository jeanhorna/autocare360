import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { filter } from 'rxjs';
import { Rol, Usuario } from '../../core/models/api.models';
import { AuthService } from '../../core/services/auth.service';
import { NotificacionService } from '../../core/services/notificacion.service';
import { UsuarioService } from '../../core/services/usuario.service';
import { EtiquetaPipe } from '../../shared/etiqueta.pipe';
import { UsuarioFormDialog } from './usuario-form.dialog';

/** Administracion de usuarios y roles (solo ADMINISTRADOR). */
@Component({
  selector: 'app-usuarios-admin-page',
  imports: [
    ReactiveFormsModule,
    EtiquetaPipe,
    MatTableModule,
    MatFormFieldModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatProgressBarModule,
  ],
  template: `
    <section class="pagina">
      <header class="encabezado-pagina">
        <div>
          <h1>Usuarios</h1>
          <p>Crea cuentas para el personal del taller y gestiona sus roles</p>
        </div>
        <button matButton="filled" (click)="abrirFormulario()">
          <mat-icon>person_add</mat-icon>
          Nuevo usuario
        </button>
      </header>

      <div class="fila-campos">
        <mat-form-field appearance="outline">
          <mat-label>Filtrar por rol</mat-label>
          <mat-select [formControl]="filtroRol">
            <mat-option [value]="null">Todos</mat-option>
            @for (rol of roles; track rol) {
              <mat-option [value]="rol">{{ rol | etiqueta }}</mat-option>
            }
          </mat-select>
        </mat-form-field>
      </div>

      @if (cargando()) {
        <mat-progress-bar mode="indeterminate" />
      }

      <div class="tabla-contenedor">
        <table mat-table [dataSource]="usuarios()">
          <ng-container matColumnDef="nombre">
            <th mat-header-cell *matHeaderCellDef>Nombre</th>
            <td mat-cell *matCellDef="let usuario">{{ usuario.nombre }} {{ usuario.apellido }}</td>
          </ng-container>
          <ng-container matColumnDef="correo">
            <th mat-header-cell *matHeaderCellDef>Correo</th>
            <td mat-cell *matCellDef="let usuario">{{ usuario.correo }}</td>
          </ng-container>
          <ng-container matColumnDef="telefono">
            <th mat-header-cell *matHeaderCellDef>Teléfono</th>
            <td mat-cell *matCellDef="let usuario">{{ usuario.telefono ?? '—' }}</td>
          </ng-container>
          <ng-container matColumnDef="rol">
            <th mat-header-cell *matHeaderCellDef>Rol</th>
            <td mat-cell *matCellDef="let usuario">{{ usuario.rol | etiqueta }}</td>
          </ng-container>
          <ng-container matColumnDef="acciones">
            <th mat-header-cell *matHeaderCellDef>Acciones</th>
            <td mat-cell *matCellDef="let usuario">
              <button matButton [matMenuTriggerFor]="menuRol" [disabled]="esUsuarioActual(usuario)">
                <mat-icon>manage_accounts</mat-icon>
                Cambiar rol
              </button>
              <mat-menu #menuRol="matMenu">
                @for (rol of roles; track rol) {
                  <button mat-menu-item [disabled]="rol === usuario.rol" (click)="cambiarRol(usuario, rol)">
                    {{ rol | etiqueta }}
                  </button>
                }
              </mat-menu>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="columnas"></tr>
          <tr mat-row *matRowDef="let fila; columns: columnas"></tr>
        </table>
      </div>
    </section>
  `,
})
export class UsuariosAdminPage {
  private readonly usuarioService = inject(UsuarioService);
  private readonly auth = inject(AuthService);
  private readonly notificacion = inject(NotificacionService);
  private readonly dialog = inject(MatDialog);

  readonly columnas = ['nombre', 'correo', 'telefono', 'rol', 'acciones'];
  readonly roles: Rol[] = ['CLIENTE', 'RECEPCIONISTA', 'ADMINISTRADOR'];
  readonly usuarios = signal<Usuario[]>([]);
  readonly cargando = signal(true);
  readonly filtroRol = new FormControl<Rol | null>(null);

  constructor() {
    this.filtroRol.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => this.cargar());
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.usuarioService.listar(this.filtroRol.value).subscribe({
      next: (usuarios) => {
        this.usuarios.set(usuarios);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }

  /** El administrador no puede quitarse su propio rol. */
  esUsuarioActual(usuario: Usuario): boolean {
    return this.auth.usuario()?.idUsuario === usuario.idUsuario;
  }

  cambiarRol(usuario: Usuario, rol: Rol): void {
    this.usuarioService.cambiarRol(usuario.idUsuario, rol).subscribe({
      next: (actualizado) => {
        this.notificacion.exito(`${actualizado.nombre} ${actualizado.apellido} ahora es ${rol.toLowerCase()}`);
        this.cargar();
      },
      error: () => undefined,
    });
  }

  abrirFormulario(): void {
    this.dialog
      .open<UsuarioFormDialog, void, Usuario>(UsuarioFormDialog, { width: '640px' })
      .afterClosed()
      .pipe(filter(Boolean))
      .subscribe((usuario) => {
        this.notificacion.exito(`Usuario ${usuario.correo} creado`);
        this.cargar();
      });
  }
}