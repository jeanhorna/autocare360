import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule } from '@angular/material/dialog';
import { Observable, map } from 'rxjs';

export interface ConfirmacionData {
  titulo: string;
  mensaje: string;
  textoConfirmar?: string;
}

/** Dialogo generico de confirmacion. */
@Component({
  selector: 'app-confirmar-dialog',
  imports: [MatDialogModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>{{ data.titulo }}</h2>
    <mat-dialog-content>{{ data.mensaje }}</mat-dialog-content>
    <mat-dialog-actions align="end">
      <button matButton mat-dialog-close>Volver</button>
      <button matButton="filled" [mat-dialog-close]="true">{{ data.textoConfirmar ?? 'Confirmar' }}</button>
    </mat-dialog-actions>
  `,
})
export class ConfirmarDialog {
  readonly data = inject<ConfirmacionData>(MAT_DIALOG_DATA);
}

/** Abre el dialogo y emite true solo si el usuario confirma. */
export function confirmar(dialog: MatDialog, data: ConfirmacionData): Observable<boolean> {
  return dialog
    .open(ConfirmarDialog, { data, width: '420px' })
    .afterClosed()
    .pipe(map((resultado) => resultado === true));
}