import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { AuthGuardService } from '../core/auth-guard.service';

import { BankingAccessComponent } from './banking-access.component';
import { NotFoundComponent } from './not-found/not-found.component';
import { PerfilComponent } from './perfil/perfil.component';
import { LoginComponent } from './login/login.component';
import { AvisoComponent } from './aviso/aviso.component';
import { PasschangeComponent } from './passchange/passchange.component';
import { MeetingsComponent } from './meetings/meetings.component';

const routes: Routes = [
    {path: '', component: BankingAccessComponent, children: [
    {path: '', component: LoginComponent},
    {path: 'login', component: LoginComponent},
    {path: 'perfil', component: PerfilComponent, canActivate: [AuthGuardService]},
    {path: 'aviso', component: AvisoComponent, canActivate: [AuthGuardService]},
    {path: 'passchange', component: PasschangeComponent, canActivate: [AuthGuardService]},
    {path: 'juntas', component: MeetingsComponent, canActivate: [AuthGuardService]},
    {path: 'juntas-emisor', component: MeetingsComponent, canActivate: [AuthGuardService]},
    {
      path: '',
      loadChildren: '../custodio/custodio.module#CustodioModule',
      canActivate: [AuthGuardService]
    },
    {
      path: '',
      loadChildren: '../emisor/emisor.module#EmisorModule',
      canActivate: [AuthGuardService]
    },
    {
      path: '',
      loadChildren: '../admin/admin.module#AdminModule',
      canActivate: [AuthGuardService]
    },
    {
      path: 'not-found',
      component: NotFoundComponent
    },
    {
      path: '**',
      redirectTo: 'not-found'
    }
  ]},
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BankingAccessRoutingModule { }
