import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { AuthGuardService } from '../core/auth-guard.service';

import { MenuAdminComponent } from './menu-admin/menu-admin.component';
import { UsuariosComponent } from './usuarios/usuarios.component';
import { FormUsuarioComponent } from './form-usuario/form-usuario.component';
import { MailingComponent } from './mailing/mailing.component';

const routes: Routes = [
  { path: 'admin', component: MenuAdminComponent, canActivate: [AuthGuardService] },
  { path: 'usuarios', component: UsuariosComponent, canActivate: [AuthGuardService] },
  { path: 'custodio', component: UsuariosComponent, canActivate: [AuthGuardService] },
  { path: 'gestora', component: UsuariosComponent, canActivate: [AuthGuardService] },
  { path: 'usuario-mailing', component: UsuariosComponent, canActivate: [AuthGuardService] },
  { path: 'usuario-emisor', component: UsuariosComponent, canActivate: [AuthGuardService] },
  { path: 'usuarios/:userid', component: FormUsuarioComponent, canActivate: [AuthGuardService] },
  { path: 'mailing/:userid', component: MailingComponent, canActivate: [AuthGuardService] }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AdminRoutingModule { }
