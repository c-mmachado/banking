import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { AuthGuardService } from '../core/auth-guard.service';

import { EmisorComponent } from './emisor.component';
import { CajonesComponent } from './cajones/cajones.component';
import { VoteAdvanceComponent } from './vote-advance/vote-advance.component';
import { QuorumProjectionComponent } from './quorum-projection/quorum-projection.component';
import { BoardReportsComponent } from './board-reports/board-reports.component';
import { BoardTrackingComponent } from './board-tracking/board-tracking.component';
import { ElectronicBoardComponent } from './electronic-board/electronic-board.component';
import { CustTrackingComponent } from './cust-tracking/cust-tracking.component';

const routes: Routes = [
  { path : 'optionsemi/:jid', component: CajonesComponent, canActivate: [AuthGuardService] },
  { path : 'vote-advance/:jid', component: VoteAdvanceComponent, canActivate: [AuthGuardService] },
  { path : 'vote-advance/:jid/:pid', component: VoteAdvanceComponent, canActivate: [AuthGuardService] },
  { path : 'projection/:jid', component: QuorumProjectionComponent, canActivate: [AuthGuardService] },
  { path : 'projection/:jid/:pid', component: QuorumProjectionComponent, canActivate: [AuthGuardService] },
  { path : 'board-reports/:jid', component: BoardReportsComponent, canActivate: [AuthGuardService] },
  { path : 'board-reports/:jid/:pid', component: BoardReportsComponent, canActivate: [AuthGuardService] },
  { path : 'board-tracking/:jid', component: BoardTrackingComponent, canActivate: [AuthGuardService] },
  { path : 'board-tracking/:jid/:pid', component: BoardTrackingComponent, canActivate: [AuthGuardService] },
  { path : 'electronic-board/:jid', component: ElectronicBoardComponent, canActivate: [AuthGuardService] },
  { path : 'electronic-board/:jid/:pid', component: ElectronicBoardComponent, canActivate: [AuthGuardService] },
  { path : 'custodian-followup/:jid', component: CustTrackingComponent, canActivate: [AuthGuardService] },
  { path : 'custodian-followup/:jid/:pid', component: CustTrackingComponent, canActivate: [AuthGuardService] }

];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class EmisorRoutingModule { }
