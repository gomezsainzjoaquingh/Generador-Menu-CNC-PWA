import test from "node:test";
import assert from "node:assert/strict";
import {followingDate,MenuSession,newMenu} from "../session.js";

test("incrementa fecha y atraviesa fin de mes y de año",()=>{
  assert.equal(followingDate("2026-12-02"),"2026-12-03");
  assert.equal(followingDate("2026-12-31"),"2027-01-01");
  assert.equal(followingDate("2028-02-28"),"2028-02-29");
  assert.equal(followingDate("2028-02-29"),"2028-03-01");
});
test("salta fechas ya preparadas sin duplicarlas",()=>{
  assert.equal(followingDate("2026-12-02",["2026-12-03","2026-12-04"]),"2026-12-05");
});
test("rechaza fechas inexistentes",()=>{
  assert.throws(()=>followingDate("2026-02-30"),/Fecha no válida/);
});
test("la sustitución de fecha sigue requiriendo confirmación",()=>{
  const session=new MenuSession();
  const a=newMenu("2026-12-02");a.firsts[0]="Sopa";
  const b=newMenu("2026-12-02");b.firsts[0]="Ensalada";
  assert.equal(session.save(a).saved,true);
  assert.equal(session.save(b).saved,false);
  assert.equal(session.items[0].firsts[0],"Sopa");
});
