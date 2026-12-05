/** TEST ONLY. Local sqlite mock of the D1 prepare/bind/first/all/batch surface.
 * Explicit SQLite transactions below belong solely to this local emulator; do not send them to D1.
 */
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
export function openLocalTestDB(path=':memory:'){
  const database=new DatabaseSync(path);
  database.exec('PRAGMA foreign_keys=ON;');
  function prepare(sql,parameters=[]){
    return {
      sql,parameters,
      bind(...p){return prepare(sql,p);},
      async first(){return database.prepare(sql).get(...parameters)??null;},
      async all(){return {success:true,results:database.prepare(sql).all(...parameters)};}
    };
  }
  return {database,binding:{
    prepare,
    async batch(statements){
      database.exec('BEGIN;');
      try{
        const results=statements.map(s=>({success:true,results:database.prepare(s.sql).all(...s.parameters)}));
        database.exec('COMMIT;');return results;
      }catch(error){database.exec('ROLLBACK;');throw error;}
    }
  }};
}
export function applyLocalMigrations(database){
  for(const name of ['0001_editorial.sql','0002_release_guard.sql','0003_fixture_presentation.sql','0004_release_simulation.sql'])database.exec(readFileSync(new URL('./migrations/'+name,import.meta.url),'utf8'));
}
