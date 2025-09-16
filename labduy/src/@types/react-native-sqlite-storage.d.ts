declare module 'react-native-sqlite-storage' {
  export interface ResultSetRowList {
    length: number;
    item: (index: number) => any;
    raw: () => any[];
  }

  export interface ResultSet {
    insertId?: number;
    rowsAffected: number;
    rows: ResultSetRowList;
  }

  export interface SQLiteDatabase {
    executeSql: (sqlStatement: string, args?: any[]) => Promise<[ResultSet]>;
    close: () => Promise<void>;
    transaction: (callback: (tx: any) => void) => void;
  }

  const SQLite: {
    enablePromise: (enable: boolean) => void;
    openDatabase: (params: {
      name: string;
      location: string;
    }) => Promise<SQLiteDatabase>;
  };

  export default SQLite;
}
