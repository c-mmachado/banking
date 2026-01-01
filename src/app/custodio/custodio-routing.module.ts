import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { AuthGuardService } from '../core/auth-guard.service';

import {InstruccionesComponent} from './instrucciones/instrucciones.component';
import {CustomersComponent} from './customers/customers.component';
import {CardsComponent} from './cards/cards.component';
import {VotosComponent} from './votos/votos.component';
import {VotoGlobalComponent} from './votoglobal/votoglobal.component';

const routes: Routes = [
  { path: 'instrucciones/:jid', component: InstruccionesComponent, canActivate: [AuthGuardService] },
  { path: 'juntas/:jid', component: CustomersComponent, canActivate: [AuthGuardService] },
  { path: 'juntas/:jid/custodios/:cid', component: CardsComponent, canActivate: [AuthGuardService] },
  { path: 'juntas/:jid/custodios/:cid/votos/:entity/:refere/:num', component: VotosComponent, canActivate: [AuthGuardService] },
  { path: 'confirmacion/juntas/:jid/custodios/:cid', component: CardsComponent, canActivate: [AuthGuardService]},
  { path: 'juntas/:jid/globalvote', component: VotoGlobalComponent, canActivate: [AuthGuardService]},
  { path: 'juntas/:jid/globalvote/:cid/votos/:entity/:refere/:num', component: VotoGlobalComponent, canActivate: [AuthGuardService]}

];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CustodioRoutingModule { }
