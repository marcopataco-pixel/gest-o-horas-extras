import { useState, useCallback, useEffect } from "react";

const CFG_DEFAULT = {
  nome: "Marco Paulo Cavaco Pataco",
  empresa: "ASA – Abast.e Serv. de Aviação, Lda.",
  nMec: "100",
  vencimentoBase: 1264.00,
  valorHoraNormal: 7.29,
  taxaIrsHE: 0.0402, irsTemMes: 24.10,
  taxaSS: 0.11, ssTemMes: 24.10,
  subsidioTurno: 68.20,
  subsidioTransporte: 90.00,
  lavagemFardamento: 10.25,
  subRefeicaoExtra: 12.65,
  subRefeicaoTicket: 10.46,
  subCeia: 6.40,
  subRefeicaoOcor: 12.65,
  subTransporteOcor: 7.50,
  convHoras: 3,
  convRate: 7.29,
};

const MULT = {
  h100: 2.00, h125: 2.25, h200: 3.00, h225: 3.25,
  not125: 2.25, not225: 3.25,
};

const MONTHS = ["Janeiro","Fevereiro","Março","Abril","Maio","Junho",
                 "Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];
const DSEM = ["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"];
const TURNOS = ["06h-14h","14h-22h"];
const AUSENCIAS = ["Baixa","Férias A.A.","Férias","Folga Cia","F.Comp","Outras"];
const FOLGA_COMP = ["Folga Complementar","Folga Complementar (não paga)"];
const FOLGA_OBRIG = ["Folga Obrigatória","Folga Obrigatória (não paga)"];

const today = new Date();
function daysInMonth(m,y){ return new Date(y,m+1,0).getDate(); }
function firstDay(m,y){ return new Date(y,m,1).getDay(); }

function emptyDay(d){
  return {
    dia: d, turno: "06h-14h",
    h100:0, h125:0, h200_util:0, h225_util:0,
    h200_folga:0, h225_folga:0,
    not125:0, not225:0, conv:0,
    ceia:0, refExtra:0, transp:0, tickets:0,
    ausencia: "", obs: "",
  };
}

function initMonth(m,y){ return Array.from({length:daysInMonth(m,y)},(_,i)=>emptyDay(i+1)); }

function calcDay(d,cfg){
  const b = cfg.valorHoraNormal;
  const v100 = d.h100 * b * MULT.h100;
  const v125 = d.h125 * b * MULT.h125;
  const v200u = d.h200_util * b * MULT.h200;
  const v225u = d.h225_util * b * MULT.h225;
  const v200f = d.h200_folga * b * MULT.h200;
  const v225f = d.h225_folga * b * MULT.h225;
  const vNot125 = d.not125 * b * MULT.not125;
  const vNot225 = d.not225 * b * MULT.not225;
  const vConv = d.conv * cfg.convHoras * cfg.convRate;
  const vTransp = (d.turno === "06h-14h") ? d.transp * cfg.subTransporteOcor : 0;
  const vCeia = d.ceia * cfg.subCeia;
  const vRefExt = d.refExtra * cfg.subRefeicaoOcor;
  const vTickets = d.tickets * cfg.subRefeicaoTicket;

  const brutoHE = v100+v125+v200u+v225u+v200f+v225f+vNot125+vNot225+vConv;
  const irsHE = brutoHE * cfg.taxaIrsHE;
  const ssHE = brutoHE * cfg.taxaSS;
  const desc = irsHE + ssHE;

  return {
    v100,v125,v200u,v225u,v200f,v225f,vNot125,vNot225,vConv,
    vTransp,vCeia,vRefExt,vTickets,
    brutoHE, irsHE, ssHE, desc,
    liquido: brutoHE - desc,
    totalSub: vTransp + vCeia + vRefExt + vTickets,
  };
}

function calcMonth(days,cfg){
  const z = {h100:0,h125:0,h200_util:0,h225_util:0,h200_folga:0,h225_folga:0,
    not125:0,not225:0,conv:0,ceia:0,refExtra:0,transp:0,tickets:0,
    v100:0,v125:0,v200u:0,v225u:0,v200f:0,v225f:0,vNot125:0,vNot225:0,vConv:0,
    vTransp:0,vCeia:0,vRefExt:0,vTickets:0,brutoHE:0,irsHE:0,ssHE:0,
    presencas:0,folgas:0,baixa:0,ferias:0,feriasAA:0,folgaCia:0,fComp:0,outras:0,
    folgaComp:0, folgaObrig:0,
  };
  const t = days.reduce((acc,d)=>{
    const c = calcDay(d,cfg);
    const a = d.ausencia;
    return {
      h100:acc.h100+d.h100, h125:acc.h125+d.h125,
      h200_util:acc.h200_util+d.h200_util, h225_util:acc.h225_util+d.h225_util,
      h200_folga:acc.h200_folga+d.h200_folga, h225_folga:acc.h225_folga+d.h225_folga,
      not125:acc.not125+d.not125, not225:acc.not225+d.not225,
      conv:acc.conv+d.conv,
      ceia:acc.ceia+d.ceia, refExtra:acc.refExtra+d.refExtra,
      transp:acc.transp+d.transp, tickets:acc.tickets+d.tickets,
      v100:acc.v100+c.v100, v125:acc.v125+c.v125,
      v200u:acc.v200u+c.v200u, v225u:acc.v225u+c.v225u,
      v200f:acc.v200f+c.v200f, v225f:acc.v225f+c.v225f,
      vNot125:acc.vNot125+c.vNot125, vNot225:acc.vNot225+c.vNot225,
      vConv:acc.vConv+c.vConv,
      vTransp:acc.vTransp+c.vTransp, vCeia:acc.vCeia+c.vCeia,
      vRefExt:acc.vRefExt+c.vRefExt, vTickets:acc.vTickets+c.vTickets,
      brutoHE:acc.brutoHE+c.brutoHE, irsHE:acc.irsHE+c.irsHE,
      ssHE:acc.ssHE+c.ssHE,
      presencas:acc.presencas+(a===""?1:0), folgas:acc.folgas+(a==="Folga"||a==="Folga Cia"||a==="F.Comp"?1:0),
      baixa:acc.baixa+(a==="Baixa"?1:0), ferias:acc.ferias+(a==="Férias"?1:0),
      feriasAA:acc.feriasAA+(a==="Férias A.A."?1:0), folgaCia:acc.folgaCia+(a==="Folga Cia"?1:0),
      fComp:acc.fComp+(a==="F.Comp"?1:0), outras:acc.outras+(a==="Outras"?1:0),
      folgaComp:acc.folgaComp+(a==="Folga Complementar"?1:0),
      folgaObrig:acc.folgaObrig+(a==="Folga Obrigatória"?1:0),
    };
  }, z);

  const abonosFixos = cfg.vencimentoBase+cfg.subsidioTurno+cfg.subsidioTransporte
                    +cfg.lavagemFardamento+cfg.subRefeicaoExtra;
  const totalBruto = abonosFixos+t.brutoHE+t.vTransp+t.vCeia+t.vRefExt+t.vTickets;
  const totalDesc = t.irsHE+cfg.irisTemMes+t.ssHE+cfg.ssTemMes;
  return { ...t, abonosFixos, totalBruto, totalDesc, liquido:totalBruto-totalDesc };
}

function fmt(v,dec=2){ return v.toLocaleString("pt-PT",{minimumFractionDigits:dec,maximumFractionDigits:dec}); }
function fmtEur(v){ return `${fmt(v)} €`; }
function fmtH(v){ return `${fmt(v,1)} h`; }

// ── COLORS ────────────────────────────────────────────────────────────────────
const C = {
  bg:"#0A0E1A", surface:"#111827", card:"#1C2333", border:"#252E42",
  accent:"#3B82F6", accentLo:"rgba(59,130,246,0.12)",
  green:"#22C55E", greenLo:"rgba(34,197,94,0.12)",
  red:"#EF4444", redLo:"rgba(239,68,68,0.12)",
  orange:"#F59E0B", orangeLo:"rgba(245,158,11,0.12)",
  purple:"#A855F7",
  text:"#F1F5F9", muted:"#64748B", subtle:"#334155",
};

const S = {
  app:{ minHeight:"100vh", background:C.bg, color:C.text,
        fontFamily:"'DM Sans','Segoe UI',sans-serif", maxWidth:480,
        margin:"0 auto", paddingBottom:84 },
  header:{ background:"linear-gradient(135deg,#0F172A,#1E293B)",
           borderBottom:`1px solid ${C.border}`, padding:"14px 18px 12px",
           position:"sticky", top:0, zIndex:10 },
  card:(x={})=>({ background:C.card, border:`1px solid ${C.border}`,
                  borderRadius:16, padding:16, ...x }),
  input:{ background:C.surface, border:`1px solid ${C.border}`, borderRadius:10,
          color:C.text, padding:"8px 12px", fontSize:15, width:"100%",
          outline:"none", boxSizing:"border-box" },
  navBar:{ position:"fixed", bottom:0, left:"50%", transform:"translateX(-50%)",
           width:"100%", maxWidth:480, background:C.surface,
           borderTop:`1px solid ${C.border}`, display:"flex",
           justifyContent:"space-around", padding:"8px 0 env(safe-area-inset-bottom,12px)",
           zIndex:20, overflowX:"auto" },
  navItem:(a)=>({ display:"flex", flexDirection:"column", alignItems:"center",
                  gap:2, fontSize:9, fontWeight:a?700:400,
                  color:a?C.accent:C.muted, cursor:"pointer", flex:1,
                  background:"none", border:"none", padding:0, minWidth:60 }),
  row:(x={})=>({ display:"flex", alignItems:"center", ...x }),
  between:(x={})=>({ display:"flex", alignItems:"center", justifyContent:"space-between", ...x }),
  col:(x={})=>({ display:"flex", flexDirection:"column", ...x }),
};

function Divider(){ return <div style={{height:1,background:C.border,margin:"6px 0"}}/>; }
function SecTitle({label,color,sub}){
  return (
    <div style={{marginTop:4,marginBottom:4}}>
      <div style={{fontSize:11,fontWeight:700,color:color||C.muted,
        textTransform:"uppercase",letterSpacing:.8}}>{label}</div>
      {sub&&<div style={{fontSize:10,color:C.muted}}>{sub}</div>}
    </div>
  );
}

function StatCard({label,value,accent,icon}){
  return (
    <div style={S.card({flex:1,minWidth:0,padding:"10px 12px"})}>
      <div style={{fontSize:15,marginBottom:2}}>{icon}</div>
      <div style={{fontSize:10,color:C.muted,marginBottom:1}}>{label}</div>
      <div style={{fontSize:16,fontWeight:800,color:accent||C.text}}>{value}</div>
    </div>
  );
}

function StepRow({label,sub,value,onInc,onDec,unit="h",color}){
  return (
    <div style={S.between({gap:8,paddingBottom:3})}>
      <div style={{flex:1,minWidth:0}}>
        <div style={{fontSize:13,fontWeight:600,color:color||C.text}}>{label}</div>
        {sub&&<div style={{fontSize:10,color:C.muted}}>{sub}</div>}
      </div>
      <div style={S.row({gap:4})}>
        <button onClick={onDec} style={{background:C.surface,border:`1px solid ${C.border}`,
          color:C.text,borderRadius:7,width:30,height:30,cursor:"pointer",
          fontSize:16,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center"}}>−</button>
        <div style={{minWidth:42,textAlign:"center",fontWeight:800,fontSize:15}}>
          {fmt(value,value%1===0?0:1)}<span style={{fontSize:10,color:C.muted,marginLeft:1}}>{unit}</span>
        </div>
        <button onClick={onInc} style={{background:C.surface,border:`1px solid ${C.border}`,
          color:C.text,borderRadius:7,width:30,height:30,cursor:"pointer",
          fontSize:16,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center"}}>+</button>
      </div>
    </div>
  );
}

// ── STORAGE COM LOCALSTORAGE ──────────────────────────────────────────────────
function loadFromLS(month, year) {
  try {
    const key = `gesth_${year}_${month}`;
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : initMonth(month, year);
  } catch {
    return initMonth(month, year);
  }
}

function saveToLS(month, year, data) {
  try {
    const key = `gesth_${year}_${month}`;
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.error("Erro ao guardar dados:", e);
  }
}

function loadCfgFromLS() {
  try {
    const data = localStorage.getItem("gesth_cfg");
    return data ? JSON.parse(data) : { ...CFG_DEFAULT };
  } catch {
    return { ...CFG_DEFAULT };
  }
}

function saveCfgToLS(cfg) {
  try {
    localStorage.setItem("gesth_cfg", JSON.stringify(cfg));
  } catch (e) {
    console.error("Erro ao guardar configuração:", e);
  }
}

// ── VIEW: REGISTO (simplificado) ──────────────────────────────────────────────
function ViewRegisto({month,year,days,onChange,cfg}){
  const [sel,setSel] = useState(today.getDate());
  const nDays = daysInMonth(month,year);
  const fd = firstDay(month,year);
  const d = days[sel-1];
  const calc = calcDay(d,cfg);

  const upd=(field,val)=>{ const c=[...days]; c[sel-1]={...c[sel-1],[field]:val}; onChange(c); };
  const inc=(f,step=0.5,max=24)=>upd(f,Math.min(max,+(d[f]+step).toFixed(1)));
  const dec=(f,step=0.5)=>upd(f,Math.max(0,+(d[f]-step).toFixed(1)));

  const hasData=i=>{
    const dd=days[i];
    return dd.h100>0||dd.h125>0||dd.h200_util>0||dd.h225_util>0||
           dd.h200_folga>0||dd.h225_folga>0||dd.not125>0||dd.not225>0||
           dd.conv>0||dd.ceia>0||dd.refExtra>0||dd.transp>0||dd.tickets>0||dd.ausencia!=="";
  };

  const ausColor=a=>a==="Baixa"?C.red:a.startsWith("Férias")?C.green:
                      a.includes("Folga")||a==="F.Comp"?C.orange:C.purple;

  const isAus = d.ausencia!=="";
  const b = cfg.valorHoraNormal;

  return (
    <div style={S.col({gap:14,padding:"16px 16px 0"})}>
      {/* Calendar */}
      <div style={S.card({padding:"12px 10px"})}>
        <div style={{fontWeight:700,fontSize:15,marginBottom:8}}>{MONTHS[month]} {year}</div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:2,marginBottom:4}}>
          {["D","S","T","Q","Q","S","S"].map((l,i)=>(
            <div key={i} style={{textAlign:"center",fontSize:10,color:C.muted,fontWeight:600}}>{l}</div>
          ))}
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:2}}>
          {Array.from({length:fd},(_,i)=><div key={`e${i}`}/>)}
          {Array.from({length:nDays},(_,i)=>{
            const day=i+1, active=day===sel;
            const a=days[i].ausencia;
            const dot=hasData(i);
            const dotC=a?ausColor(a):C.green;
            return (
              <button key={day} onClick={()=>setSel(day)} style={{
                background:active?C.accent:"transparent",border:"none",
                borderRadius:8,padding:"6px 2px",cursor:"pointer",
                color:active?"#fff":C.text,fontWeight:active?700:400,
                fontSize:13,position:"relative",
              }}>
                {day}
                {dot&&!active&&<span style={{position:"absolute",bottom:2,left:"50%",
                  transform:"translateX(-50%)",width:4,height:4,borderRadius:"50%",
                  background:dotC,display:"block"}}/>}
              </button>
            );
          })}
        </div>
      </div>

      {/* Day editor */}
      <div style={S.card({display:"flex",flexDirection:"column",gap:8})}>
        <div style={S.between()}>
          <div style={{fontWeight:800,fontSize:16}}>
            {DSEM[new Date(year,month,sel).getDay()]} {sel}
          </div>
          {d.ausencia&&(
            <span style={{background:ausColor(d.ausencia)+"22",color:ausColor(d.ausencia),
              borderRadius:20,padding:"2px 10px",fontSize:11,fontWeight:700}}>
              {d.ausencia}
            </span>
          )}
        </div>

        {/* Presença / Ausência */}
        <SecTitle label="📋 Presença / Ausência" color={C.muted}/>
        <div style={{display:"flex",flexWrap:"wrap",gap:4,fontSize:11}}>
          <button onClick={()=>upd("ausencia","")} style={{
            background:d.ausencia===""?C.accent:C.surface,
            border:`1px solid ${d.ausencia===""?C.accent:C.border}`,
            color:d.ausencia===""?"#fff":C.muted,
            borderRadius:8,padding:"4px 8px",cursor:"pointer",fontWeight:600,
          }}>✅ Presente</button>
          {AUSENCIAS.map(a=>(
            <button key={a} onClick={()=>upd("ausencia",a)} style={{
              background:d.ausencia===a?ausColor(a):C.surface,
              border:`1px solid ${d.ausencia===a?ausColor(a):C.border}`,
              color:d.ausencia===a?"#fff":C.muted,
              borderRadius:8,padding:"4px 8px",cursor:"pointer",fontWeight:600,
            }}>{a}</button>
          ))}
        </div>

        {!isAus&&<>
          <Divider/>

          {/* Turno selector */}
          <SecTitle label="🕐 Turno" color={C.accent}/>
          <div style={S.row({gap:6})}>
            {TURNOS.map(t=>(
              <button key={t} onClick={()=>upd("turno",t)} style={{
                background:d.turno===t?C.accent:C.surface,
                border:`1px solid ${d.turno===t?C.accent:C.border}`,
                color:d.turno===t?"#fff":C.muted,
                borderRadius:8,padding:"6px 12px",cursor:"pointer",fontWeight:600,flex:1,
              }}>{t}</button>
            ))}
          </div>

          <Divider/>

          {/* HE Dias Úteis */}
          <SecTitle label="⏱ Extraordinário – Dia Útil" color={C.accent}/>
          <StepRow label="100%" sub={`${fmt(b*MULT.h100)} €/h`}
            value={d.h100} onInc={()=>inc("h100")} onDec={()=>dec("h100")} color={C.accent}/>
          <StepRow label="125%" sub={`${fmt(b*MULT.h125)} €/h`}
            value={d.h125} onInc={()=>inc("h125")} onDec={()=>dec("h125")} color={C.accent}/>
          <StepRow label="200%" sub={`${fmt(b*MULT.h200)} €/h`}
            value={d.h200_util} onInc={()=>inc("h200_util")} onDec={()=>dec("h200_util")} color={C.orange}/>
          <StepRow label="225%" sub={`${fmt(b*MULT.h225)} €/h`}
            value={d.h225_util} onInc={()=>inc("h225_util")} onDec={()=>dec("h225_util")} color={C.orange}/>

          <Divider/>

          {/* HE Folga / Feriado */}
          <SecTitle label="📅 Extraordinário – Folga / Feriado" color={C.orange}/>
          <StepRow label="200%" sub={`${fmt(b*MULT.h200)} €/h`}
            value={d.h200_folga} onInc={()=>inc("h200_folga")} onDec={()=>dec("h200_folga")} color={C.orange}/>
          <StepRow label="225%" sub={`${fmt(b*MULT.h225)} €/h`}
            value={d.h225_folga} onInc={()=>inc("h225_folga")} onDec={()=>dec("h225_folga")} color={C.orange}/>

          <Divider/>

          {/* Noturno */}
          <SecTitle label="🌙 Nocturno" color={C.muted}/>
          <StepRow label="Nocturno 125%" sub={`${fmt(b*MULT.not125)} €/h`}
            value={d.not125} onInc={()=>inc("not125")} onDec={()=>dec("not125")}/>
          <StepRow label="Nocturno 225%" sub={`${fmt(b*MULT.not225)} €/h`}
            value={d.not225} onInc={()=>inc("not225")} onDec={()=>dec("not225")}/>

          <Divider/>

          {/* Convocação */}
          <SecTitle label="🚨 Convocação Urgente" color={C.orange}/>
          <StepRow label="Nº Convocações"
            sub={d.conv>0?`${d.conv*cfg.convHoras}h = ${fmtEur(calc.vConv)}`:"0h"}
            value={d.conv} onInc={()=>inc("conv",1,10)} onDec={()=>dec("conv",1)}
            unit="×" color={C.orange}/>

          <Divider/>

          {/* Refeições & Subsídios */}
          <SecTitle label="🍽 Refeições & Subsídios" color={C.green}/>
          <StepRow label="Ceia" sub={`${fmt(cfg.subCeia)} €/ocor.`}
            value={d.ceia} onInc={()=>inc("ceia",1,5)} onDec={()=>dec("ceia",1)} unit="×" color={C.green}/>
          <StepRow label="Refeição Extra" sub={`${fmt(cfg.subRefeicaoOcor)} €/ocor.`}
            value={d.refExtra} onInc={()=>inc("refExtra",1,5)} onDec={()=>dec("refExtra",1)} unit="×" color={C.green}/>
          {d.turno==="06h-14h"&&(
            <StepRow label="🚌 Transporte" sub={`${fmt(cfg.subTransporteOcor)} €/ocor.`}
              value={d.transp} onInc={()=>inc("transp",1,5)} onDec={()=>dec("transp",1)} unit="×" color={C.green}/>
          )}
          <StepRow label="Ticket Refeição" sub={`${fmt(cfg.subRefeicaoTicket)} €/ticket`}
            value={d.tickets} onInc={()=>inc("tickets",1,20)} onDec={()=>dec("tickets",1)} unit="×" color={C.green}/>

          <Divider/>

          {/* Preview */}
          {(calc.brutoHE>0||calc.totalSub>0)&&(
            <div style={{background:C.greenLo,borderRadius:10,padding:"10px 14px",
              border:`1px solid ${C.green}22`}}>
              {calc.brutoHE>0&&<>
                <div style={S.between()}>
                  <span style={{fontSize:12,color:C.muted}}>Bruto HE</span>
                  <span style={{fontWeight:700,color:C.green}}>{fmtEur(calc.brutoHE)}</span>
                </div>
                <div style={S.between({marginTop:3})}>
                  <span style={{fontSize:12,color:C.muted}}>Desc. IRS+SS</span>
                  <span style={{fontSize:12,color:C.red}}>− {fmtEur(calc.desc)}</span>
                </div>
                <div style={S.between({marginTop:3})}>
                  <span style={{fontSize:12,color:C.muted}}>Líquido</span>
                  <span style={{fontWeight:800,color:C.green}}>{fmtEur(calc.liquido)}</span>
                </div>
              </>}
              {calc.totalSub>0&&(
                <div style={S.between({marginTop:calc.brutoHE>0?5:0})}>
                  <span style={{fontSize:12,color:C.muted}}>Subsídios</span>
                  <span style={{fontWeight:700,color:C.accent}}>+ {fmtEur(calc.totalSub)}</span>
                </div>
              )}
            </div>
          )}
        </>}

        <div>
          <div style={{fontSize:11,color:C.muted,marginBottom:4}}>Observações</div>
          <input style={S.input} placeholder="Nota opcional..."
            value={d.obs} onChange={e=>upd("obs",e.target.value)}/>
        </div>
      </div>
    </div>
  );
}

// ── VIEW: RESUMO (simplificado) ───────────────────────────────────────────────
function ViewResumo({month,year,days,cfg}){
  const m = calcMonth(days,cfg);
  const totalHEUtil = m.h100+m.h125+m.h200_util+m.h225_util;
  const totalHEFolga = m.h200_folga+m.h225_folga;
  const totalNot = m.not125+m.not225;

  return (
    <div style={S.col({gap:14,padding:"16px 16px 0"})}>
      <div style={{background:"linear-gradient(135deg,#1E3A5F,#0F2D4A)",
        border:`1px solid ${C.accent}44`,borderRadius:20,padding:20,textAlign:"center"}}>
        <div style={{fontSize:12,color:C.muted,marginBottom:4}}>
          Líquido — {MONTHS[month]} {year}
        </div>
        <div style={{fontSize:42,fontWeight:900,color:C.green,letterSpacing:-1}}>
          {fmtEur(m.liquido)}
        </div>
        <div style={S.row({justifyContent:"center",gap:16,marginTop:10})}>
          <span style={{fontSize:12,color:C.muted}}>
            Bruto <strong style={{color:C.text}}>{fmtEur(m.totalBruto)}</strong>
          </span>
          <span style={{fontSize:12,color:C.muted}}>
            Desc. <strong style={{color:C.red}}>{fmtEur(m.totalDesc)}</strong>
          </span>
        </div>
      </div>

      <div style={S.row({gap:8})}>
        <StatCard label="HE Úteis" value={fmtH(totalHEUtil)} icon="⏱" accent={C.accent}/>
        <StatCard label="HE Folga" value={fmtH(totalHEFolga)} icon="📅" accent={C.orange}/>
        <StatCard label="Noturno" value={fmtH(totalNot)} icon="🌙" accent={C.muted}/>
      </div>

      <div style={S.card()}>
        <div style={{fontWeight:700,fontSize:12,color:C.muted,textTransform:"uppercase",
          letterSpacing:1,marginBottom:10}}>Resumo</div>
        <div style={S.between({paddingBottom:7,marginBottom:7,borderBottom:`1px solid ${C.border}`})}>
          <span style={{fontSize:12,color:C.muted}}>Total Bruto</span>
          <span style={{fontWeight:800,fontSize:16}}>{fmtEur(m.totalBruto)}</span>
        </div>
        <div style={S.between()}>
          <span style={{fontSize:12,color:C.muted}}>Total Descontos</span>
          <span style={{fontWeight:800,fontSize:16,color:C.red}}>{fmtEur(m.totalDesc)}</span>
        </div>
      </div>

      <div style={{fontSize:11,color:C.muted,textAlign:"center",paddingBottom:4}}>
        ⚠️ Estimativa — consulte sempre o recibo oficial
      </div>
    </div>
  );
}

// ── VIEW: HISTÓRICO (simplificado) ────────────────────────────────────────────
function ViewHistorico({year,allData,cfg}){
  const months = MONTHS.map((name,i)=>({
    name, ...calcMonth(allData[i]||initMonth(i,year),cfg)
  }));
  const maxLiq = Math.max(...months.map(m=>m.liquido),1);

  return (
    <div style={S.col({gap:14,padding:"16px 16px 0"})}>
      <div style={S.card()}>
        <div style={{fontWeight:700,fontSize:12,color:C.muted,textTransform:"uppercase",
          letterSpacing:1,marginBottom:14}}>Líquido por Mês — {year}</div>
        {months.map((m)=>{
          const active = m.brutoHE>0||m.presencas>0;
          const pct = m.liquido/maxLiq*100;
          return (
            <div key={m.name} style={{marginBottom:10}}>
              <div style={S.between({marginBottom:3})}>
                <span style={{fontSize:12,color:active?C.text:C.muted,fontWeight:active?600:400}}>
                  {m.name.slice(0,3)}
                </span>
                <span style={{fontSize:12,fontWeight:700,color:active?C.green:C.muted}}>
                  {active?fmtEur(m.liquido):"—"}
                </span>
              </div>
              <div style={{height:6,background:C.surface,borderRadius:4,overflow:"hidden"}}>
                <div style={{height:"100%",width:`${active?pct:0}%`,
                  background:`linear-gradient(90deg,${C.accent},${C.green})`,
                  borderRadius:4,transition:"width .5s ease"}}/>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── VIEW: DEFINIÇÕES ──────────────────────────────────────────────────────────
function ViewDefinicoes({cfg,onChange}){
  const display=(k,u)=>u==="%"?fmt(cfg[k]*100,2):fmt(cfg[k],2);
  const handle=(k,raw,u)=>{
    let v=parseFloat(raw.replace(",","."));
    if(isNaN(v)) return;
    if(u==="%") v=v/100;
    onChange({...cfg,[k]:v});
  };

  return (
    <div style={S.col({gap:14,padding:"16px 16px 0"})}>
      <div style={S.card({background:`${C.orange}11`,border:`1px solid ${C.orange}33`})}>
        <div style={{fontSize:12,color:C.orange,fontWeight:700,marginBottom:4}}>💾 Auto-gravação</div>
        <div style={{fontSize:12,color:C.muted}}>
          Os dados são guardados automaticamente no telemóvel. Não precisa de conta ou login.
        </div>
      </div>

      <div style={S.card()}>
        <div style={{fontWeight:700,fontSize:12,color:C.muted,textTransform:"uppercase",
          letterSpacing:1,marginBottom:12}}>Vencimentos</div>
        {[
          {k:"vencimentoBase", l:"Vencimento Base", u:"€"},
          {k:"valorHoraNormal", l:"Hora Normal", u:"€/h"},
        ].map(({k,l,u})=>(
          <div key={k} style={{marginBottom:12}}>
            <div style={S.between({marginBottom:4})}>
              <span style={{fontSize:12,color:C.muted}}>{l}</span>
              <span style={{fontSize:11,color:C.subtle}}>{u}</span>
            </div>
            <input style={{...S.input,textAlign:"right",fontWeight:700,color:C.accent}}
              key={`${k}-${cfg[k]}`} defaultValue={display(k,u)}
              onBlur={e=>handle(k,e.target.value,u)}
              onKeyDown={e=>{if(e.key==="Enter")e.target.blur();}}/>
          </div>
        ))}
      </div>

      <button onClick={()=>onChange({...CFG_DEFAULT})} style={{
        background:C.red,border:"none",color:"#fff",borderRadius:10,
        padding:"12px",fontSize:13,fontWeight:700,cursor:"pointer",width:"100%",
      }}>🔄 Repor valores</button>
      <div style={{height:8}}/>
    </div>
  );
}

// ── APP ───────────────────────────────────────────────────────────────────────
export default function App(){
  const [tab,setTab] = useState("registo");
  const [month,setMonth] = useState(today.getMonth());
  const [year] = useState(today.getFullYear());
  const [cfg,setCfg] = useState(loadCfgFromLS());
  const [allData,setAllData] = useState(
    Array.from({length:12},(_,i)=>loadFromLS(i,year))
  );

  const days = allData[month];
  const setDays = useCallback((nd)=>{
    saveToLS(month,year,nd);
    setAllData(prev=>{ const c=[...prev]; c[month]=nd; return c; });
  },[month,year]);

  const setCfgWithSave = (newCfg)=>{
    setCfg(newCfg);
    saveCfgToLS(newCfg);
  };

  const nav = [
    {id:"registo", label:"Registo", emoji:"📅"},
    {id:"resumo", label:"Resumo", emoji:"💶"},
    {id:"historico", label:"Histórico", emoji:"📈"},
    {id:"definicoes", label:"Defin.", emoji:"⚙️"},
  ];

  return (
    <div style={S.app}>
      {/* Header */}
      <div style={S.header}>
        <div style={S.between()}>
          <div>
            <div style={{fontSize:11,color:C.muted}}>✈ {cfg.empresa}</div>
            <div style={{fontWeight:800,fontSize:15,marginTop:1}}>
              Gestão HE
            </div>
          </div>
          {(tab==="registo"||tab==="resumo")&&(
            <div style={S.row({gap:5})}>
              <button onClick={()=>setMonth(m=>Math.max(0,m-1))} style={{
                background:C.surface,border:`1px solid ${C.border}`,color:C.text,
                borderRadius:8,padding:"6px 10px",cursor:"pointer",fontSize:16,
              }}>‹</button>
              <div style={{background:C.accentLo,borderRadius:8,padding:"6px 10px",
                fontSize:13,fontWeight:700,color:C.accent,minWidth:84,textAlign:"center"}}>
                {MONTHS[month].slice(0,3)} {year}
              </div>
              <button onClick={()=>setMonth(m=>Math.min(11,m+1))} style={{
                background:C.surface,border:`1px solid ${C.border}`,color:C.text,
                borderRadius:8,padding:"6px 10px",cursor:"pointer",fontSize:16,
              }}>›</button>
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div>
        {tab==="registo" && <ViewRegisto month={month} year={year} days={days} onChange={setDays} cfg={cfg}/>}
        {tab==="resumo" && <ViewResumo month={month} year={year} days={days} cfg={cfg}/>}
        {tab==="historico" && <ViewHistorico year={year} allData={allData} cfg={cfg}/>}
        {tab==="definicoes" && <ViewDefinicoes cfg={cfg} onChange={setCfgWithSave}/>}
      </div>

      {/* Bottom nav */}
      <div style={S.navBar}>
        {nav.map(({id,label,emoji})=>(
          <button key={id} style={S.navItem(tab===id)} onClick={()=>setTab(id)}>
            <span style={{fontSize:18}}>{emoji}</span>
            <span>{label}</span>
            {tab===id&&<span style={{width:4,height:4,borderRadius:"50%",
              background:C.accent,display:"block"}}/>}
          </button>
        ))}
      </div>
    </div>
  );
}
