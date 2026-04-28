import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import {
  CapacitorSQLite,
  SQLiteConnection,
  SQLiteDBConnection,
} from '@capacitor-community/sqlite';

const SQLITE_DATABASE_NAME = 'quotes_db';
const SQLITE_DATABASE_VERSION = 1;

@Injectable({
  providedIn: 'root',
})
export class SqliteService {
  private readonly sqlite = new SQLiteConnection(CapacitorSQLite);
  private initializationPromise?: Promise<boolean>;

  readonly platform = Capacitor.getPlatform();

  async initialize(): Promise<boolean> {
    this.initializationPromise ??= this.initializeInternal();

    return this.initializationPromise;
  }

  async getConnection(
    databaseName = SQLITE_DATABASE_NAME,
    readonly = false,
  ): Promise<SQLiteDBConnection> {
    const initialized = await this.initialize();

    if (!initialized) {
      throw new Error('SQLite is not available in the current runtime.');
    }

    const consistency = await this.sqlite.checkConnectionsConsistency();
    const hasConnection = (await this.sqlite.isConnection(databaseName, readonly)).result;

    if (consistency.result && hasConnection) {
      return this.sqlite.retrieveConnection(databaseName, readonly);
    }

    return this.sqlite.createConnection(
      databaseName,
      false,
      'no-encryption',
      SQLITE_DATABASE_VERSION,
      readonly,
    );
  }

  async persistToStore(_databaseName = SQLITE_DATABASE_NAME): Promise<void> {
    if (this.platform === 'web') {
      return;
    }
  }

  private async initializeInternal(): Promise<boolean> {
    try {
      if (this.platform === 'web') {
        return false;
      }

      return Capacitor.isPluginAvailable('CapacitorSQLite');
    } catch (error) {
      console.warn('SQLite initialization failed, using fallback storage.', error);
      return false;
    }
  }
}
