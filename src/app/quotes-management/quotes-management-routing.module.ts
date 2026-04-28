import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { QuotesManagementPage } from './quotes-management.page';

const routes: Routes = [
  {
    path: '',
    component: QuotesManagementPage,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class QuotesManagementPageRoutingModule {}
