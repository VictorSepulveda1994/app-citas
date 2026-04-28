import { APP_INITIALIZER, NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouteReuseStrategy } from '@angular/router';

import { IonicModule, IonicRouteStrategy } from '@ionic/angular';

import { AppComponent } from './app.component';
import { AppRoutingModule } from './app-routing.module';
import { SqliteService } from './services/sqlite.service';

function initializeSqlite(sqliteService: SqliteService): () => Promise<boolean> {
  return () => sqliteService.initialize();
}

@NgModule({
  declarations: [AppComponent],
  imports: [BrowserModule, IonicModule.forRoot(), AppRoutingModule],
  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    {
      provide: APP_INITIALIZER,
      useFactory: initializeSqlite,
      deps: [SqliteService],
      multi: true,
    },
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
