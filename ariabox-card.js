const modes={off:['power','Spento'],heat:['fire','Riscaldamento'],cool:['snowflake','Raffreddamento'],dry:['water-percent','Deumidificazione'],fan_only:['fan','Ventilazione'],auto:['autorenew','Automatico'],heat_cool:['autorenew','Automatico']};
const decimal=v=>v==null||v===''||!Number.isFinite(Number(v))?'—':Number(v).toLocaleString('it-IT',{minimumFractionDigits:1,maximumFractionDigits:1});
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Share only concurrent reads on the same connection. Never keep a stale registry.
const registryRequests=new WeakMap();
function registryRows(hass){
 const key=hass.connection||hass;
 let request=registryRequests.get(key);
 if(!request){
  request=Promise.resolve(hass.callWS({type:'config/entity_registry/list'}))
    .finally(()=>registryRequests.delete(key));
  registryRequests.set(key,request);
 }
 return request;
}
class AriaboxCard extends HTMLElement {
 constructor(){super();this.attachShadow({mode:'open'});this.expanded=false;this.manualExpanded=false;this.manualDuration='120';this.manualBusy=false;this.ids={};this.pending=null;this.sending=false;this.fanPending=null;this.shadowRoot.addEventListener('pointerdown',e=>{if(!e.target.closest?.('button'))return;this.pointerBusy=true;clearTimeout(this.pointerTimer);this.pointerTimer=setTimeout(()=>{this.pointerBusy=false;this.render();},1500);});for(const type of ['pointerup','pointercancel'])this.shadowRoot.addEventListener(type,()=>{clearTimeout(this.pointerTimer);this.pointerTimer=setTimeout(()=>{this.pointerBusy=false;this.render();},80);});}
 setConfig(c){this.lastMarkup=null;clearTimeout(this.modeTimer);this.modePending=null;clearTimeout(this.fanTimer);this.fanPending=null;clearTimeout(this.timer);clearTimeout(this.confirmTimer);this.pending=null;this.sending=false;if(!c.entity)throw Error('Selezionare un climate Ariabox');this.config=c;this.expanded=c.layout==='extended'||c.compact===false;this.resolved=null;this.ids={};this.resolve();this.render();}
 set hass(h){this._hass=h;if(this.modePending&&this.modeConfirmed(h.states[this.config?.entity]?.state,this.modePending)){this.modePending=null;clearTimeout(this.modeTimer);}if(this.fanPending&&h.states[this.config?.entity]?.attributes.fan_mode===this.fanPending.mode){this.fanPending=null;clearTimeout(this.fanTimer);}if(!this.sending&&!this.timer&&this.pending!==null&&Number(h.states[this.config?.entity]?.attributes.temperature)===this.pending){this.pending=null;clearTimeout(this.confirmTimer);}this.resolve();this.render();}
 schedulerSummary(){
  if(this.renderData)return this.renderData.summary;
  return this.findSummary();
 }
 findSummary(){
  if(!this._hass||!this.config)return null;
  const entity=this.config.entity;
  const matches=Object.values(this._hass.states).filter(s=>
   /^sensor\.ariabox_scheduler_.*_riepilogo$/.test(s.entity_id)&&
   Object.values(s.attributes.gruppi||{}).some(g=>(g.units||[]).includes(entity)));
  // In case several Scheduler instances exist, select the one that is
  // actually maintaining this climate before falling back to other matches.
  return matches.find(s=>s.state==='attivo'&&
   (s.attributes.mantenimento_unita||[]).includes(entity))||
   matches.find(s=>s.state==='attivo'&&!s.attributes.monitoraggio_generale)||
   matches[0]||null;
 }
 schedulerManual(){
  if(!this._hass||!this.config)return null;
  const states=this._hass.states;
  const summary=this.schedulerSummary();
  if(!summary)return null;
  const monitor=summary.attributes.monitoraggio_generale===true;
  const group=Object.values(summary.attributes.gruppi||{}).find(g=>(g.units||[]).includes(this.config.entity))||{};
  const manual=states[summary.entity_id.replace(/_riepilogo$/,'_manuale')];
  const detail=summary.attributes.mantenimento_dettaglio?.[this.config.entity];
  const closed=summary.attributes.chiusura===true;
  const fromStandby=closed&&detail?.attivo===true&&detail.avvio_manuale_in_chiusura===true;
  const allowed=summary.state==='attivo'&&!monitor&&!group.monitor_only;
  const reason=!allowed?'Scheduler disattivato o in Solo monitoraggio':
    summary.attributes.blocco===true?'Blocco energetico attivo o non disponibile':
    closed&&!fromStandby?'Chiusura o festività. Verifica lo Stby, i calendari e la versione dello Scheduler.':'';
  return {state:manual?.attributes?.forzature?.[this.config.entity]||null,
          allowed,blocked:!!reason,reason,fromStandby,
          entity:manual?.entity_id||null};
 }
 schedulerMaintenance(summary=this.schedulerSummary()){
  if(!summary)return false;
  // Scheduler 0.2.11+ also reports explicit per-climate diagnostics.
  const detail=summary.attributes.mantenimento_dettaglio?.[this.config.entity];
  if(typeof detail?.attivo==='boolean')return summary.state==='attivo'&&detail.attivo;
  // Scheduler 0.2.10+ publishes the definitive per-climate list.
  // This includes Current and Legacy alike; retain a fallback for
  // older Scheduler versions that do not expose this attribute yet.
  if(Array.isArray(summary.attributes.mantenimento_unita)){
   return summary.state==='attivo'&&
    summary.attributes.mantenimento_unita.includes(this.config.entity);
  }
  if(summary.state!=='attivo'||summary.attributes.monitoraggio_generale===true||
     summary.attributes.stagione!=='heat'||summary.attributes.chiusura!==true||
     summary.attributes.blocco===true)return false;
  const group=Object.values(summary.attributes.gruppi||{}).find(g=>(g.units||[]).includes(this.config.entity));
  if(!group||group.enabled===false||group.monitor_only===true||group.vacation_protection!==true)return false;
  return !this.schedulerManual()?.state;
 }
 standbyLabel(){
  const summary=this.schedulerSummary();
  if(!this.schedulerMaintenance(summary)||this.schedulerManual()?.state)return '';
  const entity=this.config.entity;
  const {gruppi,mantenimento_dettaglio}=summary.attributes;
  const name=mantenimento_dettaglio?.[entity]?.gruppo;
  const group=name!=null ? gruppi[name] : Object.values(gruppi).find(g=>g.units?.includes(entity));
  const value=group?.vacation_temp;
  const temp=typeof value==='number'||(typeof value==='string'&&value.trim()) ? decimal(value) : '—';
  const reading=temp==='—'?'':`<span class="standby-temperature">${temp} °C</span>`;
  return `<span class="maintenance-label" title="Mantenimento notturno, weekend o vacanze attivo">Stby${reading}</span>`;
 }
 operationCaption(mode,override){
  const label=modes[mode]?.[1]||mode||'Non disponibile';
  const unit=this._hass?.states?.[this.config.entity];
  if(!['heat','cool'].includes(mode)||unit?.state!==mode)return esc(label);
  const summary=this.schedulerSummary();
  const detail=summary?.attributes?.mantenimento_dettaglio?.[this.config.entity];
  const phase=override?'manuale':summary?.state==='attivo'?detail?.fase:null;
  const source=({normale:'Normale',anticipo:'Anticipo',manuale:'Manuale',
   mantenimento:'Mantenimento',errore:'Comando non confermato',arresto:'Spegnimento in corso'})[phase];
  const caption=source?esc(label)+' · <strong class="operation '+esc(phase)+'">'+esc(source)+'</strong>':esc(label);
  if(mode!=='heat'||(phase&&phase!=='normale')||this.isLegacy()||this.config.driver==='samsung'||this.samsungPrefix())return caption;
  return this.defrostActive()===true?caption+' · <strong class="operation defrost">Sbrinamento</strong>':caption;
 }
 defrostActive(){
  const sensor=this.state('32018');
  const registry=this._hass?.entities;
  const device=registry?.[this.config.entity]?.device_id;
  const source=registry?.[sensor?.entity_id]?.device_id;
  if(device&&source&&source!==device)return null;
  const value=sensor?.state;
  if(value==='1'||value==='on')return true;
  if(value==='0'||value==='off')return false;
  return null;
 }
 schedulerStandbyReason(){
  const summary=this.schedulerSummary();
  const reason=summary?.attributes?.mantenimento_dettaglio?.[this.config?.entity]?.motivo;
  return reason&&this.schedulerMaintenance(summary) ? 'Stby mantenimento: '+reason : '';
 }
 async manualAction(start){
  if(this.manualBusy)return;
  this.manualBusy=true;this.commandError='';
  try {
   if(start){
    const manual=this.schedulerManual();
    if(!manual||manual.blocked)throw new Error(manual?.reason||'Scheduler non disponibile');
    const raw=this._hass.states[this.config.entity]?.attributes?.temperature;
    const temp=Number(raw);
    if(raw==null||!String(raw).trim()||!Number.isFinite(temp))throw new Error('Setpoint non disponibile');
    await this._hass.callService('ariabox_scheduler','manual_start',{
      entity_id:this.config.entity,duration_minutes:Number(this.manualDuration),temperature:temp,
      ...(manual.fromStandby?{from_standby:true}:{})
    });
   }else{
    await this._hass.callService('ariabox_scheduler','manual_stop',{entity_id:this.config.entity});
   }
   this.manualExpanded=false;
  }catch(e){this.commandError='Forzatura manuale: '+(e.message||e);}
  finally{this.manualBusy=false;this.render();}
 }
 async resolve(){if(!this._hass||!this.config||this.loading)return;const entity=this.config.entity;if(this.resolved===entity)return;this.loading=true;try{const rows=await registryRows(this._hass);if(this.config.entity!==entity)return;const cl=rows.find(r=>r.entity_id===entity);if(!cl?.device_id)throw Error('Dispositivo non trovato');const prefix=cl.unique_id.replace(/_climate$/,'');this.ids=Object.fromEntries(rows.filter(r=>r.device_id===cl.device_id&&r.unique_id?.startsWith(prefix+'_')&&!r.disabled_by).map(r=>[r.unique_id.slice(prefix.length+1),r.entity_id]));this.resolved=entity;this.discoveryError='';}catch(e){if(this.config.entity===entity){this.discoveryError='';this.resolved=entity;}}finally{this.loading=false;if(this.config.entity!==entity)this.resolve();this.render();}}
 samsungPrefix(){return this.config.outdoor_unit||'';}
 isLegacy(){return this.config.driver==='legacy'||(['auto','ariabox','modbus',undefined].includes(this.config.driver)&&!!(this.ids.legacy_pressure||this.ids.legacy_power||this._hass?.states['sensor.pressione_'+this.config.entity.split('.')[1]]));}
 entityId(k){
  const ids=this.renderData?.ids;
  if(ids?.has(k))return ids.get(k);
  const id=this.lookupId(k);
  ids?.set(k,id);
  return id;
 }
 lookupId(k){const suffix=this.config.entity.split('.')[1];const aliases={'32018':[`${suffix}_sbrinamento`],power:[`consumo_istantaneo_${suffix}`,`potenza_${suffix}`],energy:[`consumo_${suffix}`],pressure:[`pressione_${suffix}`],pressure_reset:[`reset_pressione_${suffix}`]};for(let i=1;i<=3;i++){aliases[`fan_${i}_3`]=[`ventola_${i}_${suffix}`];aliases[`fan_${i}_31`]=[`consumo_ventola_${i}_${suffix}`];aliases[`fan_${i}_10`]=[`allarme_1_ventola_${i}_${suffix}`];aliases[`fan_${i}_17`]=[`allarme_2_ventola_${i}_${suffix}`];aliases[`fan_${i}_reset`]=[`reset_ventola_${i}_${suffix}`];}const p=this.samsungPrefix();const map={power:'power',energy:'energy','32002':'compressor_frequency','32012':'high_pressure','32013':'low_pressure','32006':'outside_temperature','32005':'condensing_temperature','32007':'discharge_temperature','32009':'evaporating_temperature',ipm:'inverter_ipm_temperature',hours:'compressor_run_hours',current:'compressor_current',health:'health_status'};const binary={compressor:'compressor',communication:'communication_error',maintenance:'maintenance_required'};const indoor={fault:'fault',filter:'filter',scheduled:'scheduled'};const samsung=p&&(map[k]?'sensor.'+p+'_'+map[k]:binary[k]?'binary_sensor.'+p+'_'+binary[k]:indoor[k]?'binary_sensor.'+suffix+'_'+indoor[k]:k==='remote_lock'?'switch.'+suffix+'_remote_lock':null);return this.config[`${k}_entity`]||this.config.entities?.[k]||((this.config.driver==='samsung'||(!this.config.driver||this.config.driver==='auto')&&p)?samsung:null)||this.ids[k]||this.ids['legacy_'+k]||aliases[k]?.map(n=>((k.endsWith('_reset')||k==='pressure_reset')?'switch.':'sensor.')+n).find(n=>this._hass?.states[n]);}
 state(k){return this._hass?.states[this.entityId(k)];}
 fanPower(fans){
  const total=this.num('fan_total_power');
  if(!fans.length)return {text:this.val('fan_total_power'),partial:false};
  const missing=[];
  let watts=0;
  for(const i of fans){
   const key=`fan_${i}_31`, state=this.state(key);
   const v=this.num(key),unit=state?.attributes?.unit_of_measurement;
   if(v===null||v<0||!String(state?.state??'').trim()||!['W','kW'].includes(unit)){
    missing.push('V'+i);
   }else watts+=unit==='kW'?v*1000:v;
  }
  const valid=fans.length-missing.length;
  if(!missing.length){
   return {text:total!==null?this.val('fan_total_power'):decimal(watts)+' W',partial:false};
  }
  if(!valid&&total!==null)return {text:this.val('fan_total_power'),partial:false};
  const value=valid?decimal(watts)+' W':'—';
  const label=valid?'Parziale':'Nessun dato';
  const note=label+' · '+valid+'/'+fans.length;
  return {text:value+'<small class="unknown" title="Dati mancanti per '+missing.join(', ')+'">'+note+'</small>',partial:true};
 }
 fanAlarmText(i){
  const first=this.num(`fan_${i}_10`),second=this.num(`fan_${i}_17`);
  if(first===null||second===null||(!first&&!second))return '';
  const row=this.state('fan_alarm_history')?.attributes?.eventi?.find(
   e=>e.ventola===i&&!e.fine&&e.reg10===first&&e.reg17===second);
  const label=this.config.fan_alarm_labels?.[first+'/'+second]??row?.descrizione;
  return label?'<small class="err">'+esc(label)+'</small>':'';
 }
 alarmHistory(){
  const history=this.state('fan_alarm_history')?.attributes?.eventi;
  if(!Array.isArray(history)||!history.length)return '';
  const stamp=iso=>{
   if(!iso||!Number.isFinite(Date.parse(iso)))return '—';
   const format={day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit'};
   if(this._hass.config?.time_zone)format.timeZone=this._hass.config.time_zone;
   return new Date(iso).toLocaleString('it-IT',format);
  };
  return '<div class="sep"><b>Storico allarmi ventole</b>'+
   history.slice(-5).reverse().map(e=>{
    const code=(e.reg10??'—')+'/'+(e.reg17??'—');
    const label=this.config.fan_alarm_labels?.[code]??e.descrizione;
    const reason=e.fine?(e.esito==='cambiato'?'Codice cambiato':'Rientrato')+' · '+stamp(e.fine):
     e.notifica==='incerto'?'Verifica non disponibile':e.notifica==='persistente'?'Allarme persistente':
     e.gestione==='blocco'?'Blocco · verificare la causa':e.gestione==='automatico'&&!e.reset?'In attesa del rientro automatico':'Rientro da verificare';
    const reset=e.reset?'<small>Reset '+esc(e.tipo_reset)+' · '+esc(stamp(e.reset))+'</small>':'';
    return '<div class="sep"><b>V'+esc(e.ventola)+' · '+esc(code)+'</b>'+
     (typeof label==='string'?' · '+esc(label):'')+
     '<small>Rilevato · '+esc(stamp(e.inizio))+'</small>'+reset+'<small>'+esc(reason)+'</small></div>';
   }).join('')+'</div>';
 }
 energyValue(k){const s=this.state(k),n=this.num(k);if(n===null)return '—';const u=s.attributes.unit_of_measurement||'';return esc(Number(['W','Wh'].includes(u)?n/1000:n).toLocaleString('it-IT',{minimumFractionDigits:k==='power'?2:0,maximumFractionDigits:k==='power'?2:0})+' '+({W:'kW',Wh:'kWh'}[u]||u));}
 num(k){const s=this.state(k)?.state;return s==null||s===''||!Number.isFinite(Number(s))?null:Number(s);}
 val(k){const s=this.state(k);
 if(k==='32018'){const active=this.defrostActive();return active===null?'—':active?'Sì':'No';}
 if(k==='last_defrost'){const value=s?.state;if(!value||['unknown','unavailable'].includes(value))return '—';const date=new Date(value);return Number.isNaN(date.getTime())?'—':esc(date.toLocaleString('it-IT',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}));}
 return s&&['binary_sensor','switch'].includes(s.entity_id.split('.')[0])?esc(s.state==='on'?'ON':s.state==='off'?'OFF':s.state):s&&k==='health'?esc(s.state):this.num(k)===null?'—':`${esc(['°C','°F'].includes(s.attributes.unit_of_measurement)?decimal(s.state):s.state)} ${esc(s.attributes.unit_of_measurement||'')}`;}
 status(keys){const ns=keys.map(k=>this.num(k));return ns.some(n=>n!==null&&n!==0)?'err':ns.some(n=>n===null)?'unknown':'ok';}
 async service(domain,service,data){try{await this._hass.callService(domain,service,data);}catch(e){alert('Comando non riuscito: '+e.message);}}
 render(){
  if(!this.config||!this._hass||this.pointerBusy)return;
  this.renderData={summary:this.findSummary(),ids:new Map()};
  try{this.renderCard()}finally{this.renderData=null}
 }
 renderCard(){
 const c=this._hass.states[this.config.entity],a=c?.attributes||{},online=c&&!['unknown','unavailable'].includes(c.state);const displayMode=this.modePending?.mode??c?.state;const displayOn=this.modePending?this.modePending.mode!=='off':c?.state!=='off';
 const manual=this.schedulerManual(),override=manual?.state;
 const manualNote=manual&&this.manualExpanded&&!override?(!online?'Ariabox non disponibile':manual.reason||
   (manual.fromStandby?'Chiusura attiva · Avvio della sola macchina a '+decimal(a.temperature)+' °C':'')):'';
 const remaining=override?.expires_at?Math.max(0,Math.ceil((Date.parse(override.expires_at)-Date.now())/60000)):null;
 const manualTime=remaining===null?'∞':Math.floor(remaining/60)+':'+String(remaining%60).padStart(2,'0');
const fans=[1,2,3].filter(i=>[3,31,10,17,'reset'].some(k=>this.entityId(`fan_${i}_${k}`)));
 const fanPower=this.fanPower(fans);
 const legacy=this.isLegacy();const alarms=[...(legacy?[]:['30014','32016']),...fans.flatMap(i=>[`fan_${i}_10`,`fan_${i}_17`])];const samsung=!!this.samsungPrefix()&&(!this.config.driver||['auto','samsung'].includes(this.config.driver));const status=online?(samsung?(['fault','communication'].some(k=>this.state(k)?.state==='on')?'err':['fault','communication'].every(k=>this.state(k)?.state==='off')?'ok':'unknown'):this.status(alarms)):'unknown';const icon=(n)=>`<ha-icon icon="mdi:${n}"></ha-icon>`;const info=(k,v,cls='')=>{const id=k==='climate'?this.config.entity:this.entityId(k);return id?`<button type="button" class="info ${cls}" data-info="${esc(k)}" title="Ulteriori informazioni">${v}</button>`:`<span class="${cls}">${v}</span>`;};const pressurePair=()=>{const l=this.state('32013')?.attributes?.unit_of_measurement||'',h=this.state('32012')?.attributes?.unit_of_measurement||'';const trim=(k,u)=>{const v=this.val(k);return u&&v.endsWith(' '+u)?v.slice(0,-u.length-1):v;};return l&&l===h?`<span class="pressure-pair">${info('32013',`<b>${trim('32013',l)}</b>`)}/${info('32012',`<b>${trim('32012',h)}</b>`)} <b>${esc(h)}</b></span>`:`<span class="pressure-pair">${info('32013',`<b>${this.val('32013')}</b>`)}/${info('32012',`<b>${this.val('32012')}</b>`)}</span>`;};const metric=(n,v,k)=>`<div><small>${n}</small>${info(k,`<b>${v}</b>`)}</div>`;
 const legacyPressureMetric=()=>`<div><small>Pressione</small><span class="pressure-reset-group">${info('pressure',`<b>${this.val('pressure')}</b>`)}${legacy&&this.entityId('pressure_reset')?`<button type="button" class="pressure-reset-btn" data-pressure-reset title="Azzeramento pressione Ariabox Legacy" aria-label="Azzeramento pressione Ariabox Legacy" ${online&&this.state('pressure_reset')?.state!=='unavailable'&&this.state('pressure_reset')?.state!=='unknown'?'':'disabled'}>R</button>`:''}</span></div>`;const fmt=v=>v==null?'—':decimal(v)+'°';const disabled=online?'':'disabled';const supportedModes=a.hvac_modes||[];const orderedModes=[supportedModes.includes('heat_cool')&&(!supportedModes.includes('auto')||displayMode==='heat_cool')?'heat_cool':'auto','heat','cool','dry','fan_only'];const supportedFans=a.fan_modes||[];const orderedFans=['auto','low','medium','high',...supportedFans.filter(m=>!['auto','low','medium','high'].includes(m))];const detail=legacy?[]:samsung?[['Temperatura esterna','32006'],['Condensazione','32005'],['Scarico','32007'],['Evaporazione','32009'],['Inverter IPM','ipm'],['Ore compressore','hours'],['Corrente compressore','current'],['Salute macchina','health'],['Comunicazione','communication'],['Manutenzione','maintenance'],['Filtro','filter'],['Guasto','fault'],['Programmazione','scheduled'],['Blocco remoto','remote_lock']]:[['Capacità','30004'],['T0','30005'],['T2','30007'],['T2A','30008'],['T2B','30009'],['TA','30010'],['T3','32005'],['T4','32006'],['Scarico 1','32007'],['Surrisc.','32009'],['Errore int.','30014'],['Errore est.','32016'],['Sbrinamento','32018'],['Ultimo sbrinamento','last_defrost'],['Ritorno olio','32017'],['Scarico 2','32008'],['Comp. 2','32003']];
 const markup=`<style>ha-card{padding:10px;border:1px solid var(--divider-color);border-radius:12px;box-sizing:border-box}ha-card.on{border:2px solid var(--success-color,#27934b)}ha-card.err{border-color:var(--error-color,#d33)}.energy{display:grid;grid-template-columns:1fr 1fr;gap:6px}.info{background:transparent;padding:0;border:0;text-align:left;color:inherit;font:inherit}.info:hover{text-decoration:underline}.info:focus-visible{outline:2px solid var(--primary-color)}.info.temp{font-size:25px;font-weight:600}.energy button{text-align:left;background:transparent;padding:0;border:0;border-radius:0}.fanmodes{flex-wrap:wrap}.fanmodes button{flex:1}.row{display:flex;align-items:center;gap:6px;justify-content:space-between}.name{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}small{display:block;color:var(--secondary-text-color);font-size:11px}b{font-size:13px}.temp{font-size:25px;font-weight:600}.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}.sep{border-top:1px solid var(--divider-color);margin-top:7px;padding-top:7px}button,select{font:inherit;color:var(--primary-text-color);background:var(--secondary-background-color);border:0;border-radius:6px;padding:4px;cursor:pointer}button:disabled,select:disabled{opacity:.45;cursor:default}button.active{color:var(--primary-color);background:var(--divider-color)}ha-icon{--mdc-icon-size:19px}.ok{color:var(--success-color,#27934b)}.err{color:var(--error-color,#d33)}.unknown{color:var(--secondary-text-color)}.modes button{flex:1}.modes button.active[data-mode=heat]{background:#e58a24;color:#fff}.modes button.active[data-mode=cool]{background:#2589dc;color:#fff}.modes button.active[data-mode=dry]{background:#16a6a1;color:#fff}.modes button.active[data-mode=fan_only]{background:#64748b;color:#fff}.modes button.active[data-mode=auto],.modes button.active[data-mode=heat_cool]{background:#9463d6;color:#fff}.fanmodes button.active{background:#2589dc;color:#fff}.operation{color:var(--primary-text-color);font-weight:700}.operation.mantenimento{color:var(--success-color,#27934b)}.operation.anticipo{color:var(--primary-color,#1976d2)}.maintenance-label{display:inline-flex;flex-direction:column;align-items:center;line-height:1.15;font-size:11px;font-weight:600;white-space:nowrap;flex:0 0 auto;color:var(--success-color,#27934b)}.standby-temperature{font-size:12px;font-weight:700;font-variant-numeric:tabular-nums}button.power-state{min-width:64px;font-weight:700;color:#fff;background:#626973;display:inline-flex;align-items:center;justify-content:center;gap:4px}button.power-state.is-on{background:#21883f;color:#fff}button.power-state.is-off{background:#626973;color:#fff}button.power-state:disabled{opacity:.55}.detail{font-size:12px}.fanline{padding:5px 0}.notice{font-size:11px;color:var(--secondary-text-color)}.pending-note{flex:1;min-width:0;text-align:right;font-size:10px;line-height:1.15;color:var(--secondary-text-color);overflow-wrap:anywhere}.setpoint{flex-shrink:0}ha-card,ha-card.ok,ha-card.err,ha-card.unknown{color:var(--primary-text-color);border-width:2px}ha-card:not(.on):not(.err){border-color:var(--divider-color)}ha-card .name,ha-card .name .info,ha-card .temp,ha-card .info.temp,ha-card .grid b,ha-card .energy b{color:var(--primary-text-color)}ha-card .name .info{font-weight:700;font-size:14px}ha-card .info{background:transparent;padding:0;border:0;text-align:left}ha-card .grid .info{color:var(--primary-text-color)}ha-card .modes{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;margin-top:4px}ha-card .modes button,ha-card .fanmodes button{min-height:28px;min-width:0}ha-card .fanmodes{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}ha-card .modes button:disabled,ha-card .fanmodes button:disabled{opacity:.25}.brand-logo{display:inline-block;width:28px;height:34px;flex:0 0 28px;color:var(--primary-text-color);background-color:currentColor;mask-image:url('data:image/png;base64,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');mask-size:contain;mask-position:center;mask-repeat:no-repeat;-webkit-mask-image:url('data:image/png;base64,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');-webkit-mask-size:contain;-webkit-mask-position:center;-webkit-mask-repeat:no-repeat}ha-card.layout-compact{padding:8px;min-width:0}ha-card.layout-compact .row{gap:3px;min-width:0}ha-card.layout-compact .name{min-width:0}ha-card.layout-compact .brand-logo{width:24px;height:29px;flex-basis:24px}ha-card.layout-compact .name .info{font-size:13px}ha-card.layout-compact .temp,ha-card.layout-compact .info.temp{font-size:22px;white-space:nowrap}ha-card.layout-compact .power-state{min-width:44px;padding:4px 2px}ha-card.layout-compact .grid,ha-card.layout-compact .energy{gap:3px}ha-card.layout-compact .grid>div,ha-card.layout-compact .energy>button{min-width:0;overflow-wrap:anywhere}ha-card.layout-compact .fanmodes button{font-size:11px;padding-inline:2px}ha-card.layout-compact .pending-note{min-width:0;overflow-wrap:anywhere}.pressure-reset-group{display:inline-flex;align-items:center;gap:5px;max-width:100%}.pressure-reset-group .info{display:inline-block;min-width:0}.pressure-reset-btn{display:inline-flex;align-items:center;justify-content:center;flex:0 0 19px;width:19px;height:19px;min-width:19px;padding:0;border:1px solid var(--divider-color);border-radius:5px;font-size:11px;font-weight:700;line-height:1;color:var(--primary-text-color);background:var(--secondary-background-color);--hover-color:var(--primary-color)}.pressure-reset-btn:not(:disabled):hover{background:color-mix(in srgb,var(--primary-color) 20%,var(--secondary-background-color))}.pressure-pair{display:flex;align-items:baseline;gap:0;white-space:nowrap;font-size:inherit}.pressure-pair .info{display:inline;padding:0;white-space:nowrap;font-size:inherit}.pressure-pair b{white-space:nowrap}.pressure-pair>b{margin-left:2px}ha-card .grid{grid-template-columns:minmax(0,1fr) minmax(0,1.45fr) minmax(0,.8fr)}ha-card{container-type:inline-size}.modes button[data-mode=heat]{--hover-color:#e58a24}.modes button[data-mode=cool]{--hover-color:#2589dc}.modes button[data-mode=dry]{--hover-color:#16a6a1}.modes button[data-mode=fan_only]{--hover-color:#64748b}.modes button[data-mode=auto],.modes button[data-mode=heat_cool]{--hover-color:#9463d6}.fanmodes button{--hover-color:#2589dc}button.power-state{--hover-color:#21883f}.manual-controls{display:inline-flex;align-items:center;gap:5px;flex-shrink:0}.manual-controls button{width:auto;flex-shrink:0}.manual-time{font-variant-numeric:tabular-nums;white-space:nowrap;font-weight:600}.manual-stop{font-size:.85em}button[data-act=plus],button[data-act=minus],button[data-act=expand]{--hover-color:var(--primary-color)}@media(hover:hover) and (pointer:fine){ha-card button:not(.info):not(:disabled){transition:background-color .12s ease,filter .12s ease}ha-card .modes button:not(.active):not(:disabled):hover,ha-card .fanmodes button:not(.active):not(:disabled):hover,ha-card button[data-act=plus]:not(:disabled):hover,ha-card button[data-act=minus]:not(:disabled):hover,ha-card button[data-act=expand]:not(:disabled):hover{background:color-mix(in srgb,var(--hover-color) 22%,var(--secondary-background-color))}ha-card .modes button.active:not(:disabled):hover,ha-card .fanmodes button.active:not(:disabled):hover,ha-card button.power-state:not(:disabled):hover{filter:brightness(1.12)}} .pending-note{flex:0 0 auto;max-width:none;white-space:nowrap;text-align:right} .pending-note:empty{display:none}</style><ha-card class="layout-${this.config.layout||(this.config.compact===false?"extended":"compact")} ${status} ${online&&displayOn?'on':''}"><div class="row"><span class="brand-logo" role="img" aria-label="ARIABOX"></span><strong class="name">${info('climate',esc(this.config.name||a.friendly_name||this.config.entity))}</strong><span class="${status}" title="${status==='ok'?'Codici allarme zero':status==='err'?'Codice allarme non zero':'Dati incompleti'}">●</span><span class="pending-note" role="status">${this.pending!==null||this.fanPending||this.modePending?'Attesa di conferma':''}</span>${this.standbyLabel()}<button class="power-state ${online?(!displayOn?'is-off':'is-on'):''}" aria-pressed="${online&&displayOn}" data-act="power" ${disabled} title="${esc('Accensione / spegnimento'+(this.schedulerStandbyReason()?' · '+this.schedulerStandbyReason():''))}">${icon('power')} ${online?(!displayOn?'OFF':'ON'):'—'}</button>${manual?'<span class="manual-controls"><button class="manual-toggle '+(override?'is-on':'')+'" data-act="manual-toggle" title="Forzatura manuale individuale">'+icon('hand-back-right')+' Man.</button>'+(override?'<span class="manual-time" title="Tempo rimanente">'+esc(manualTime)+'</span><button type="button" class="manual-stop" data-act="manual-stop" '+(this.manualBusy?'disabled':'')+'>Termina</button>':'')+'</span>':''}</div>${manual&&this.manualExpanded&&!override?'<div class="row sep manual-override"><select data-manual-duration aria-label="Durata della forzatura"><option value="60" '+(this.manualDuration==='60'?'selected':'')+'>1 ora</option><option value="120" '+(this.manualDuration==='120'?'selected':'')+'>2 ore</option><option value="240" '+(this.manualDuration==='240'?'selected':'')+'>4 ore</option><option value="480" '+(this.manualDuration==='480'?'selected':'')+'>8 ore</option><option value="0" '+(this.manualDuration==='0'?'selected':'')+'>Senza scadenza</option></select><button type="button" data-act="manual-start" '+(!online||!manual.allowed||manual.blocked||this.manualBusy?'disabled':'')+'>Accendi</button></div>':''}${manualNote?'<div class="notice">'+esc(manualNote)+'</div>':''}<div class="row sep"><div><small>Ambiente</small>${info('climate',fmt(a.current_temperature),'temp')}</div><div class="setpoint"><small>Setpoint</small><div class="row"><button data-act="minus" ${disabled}>−</button>${info('climate',fmt(this.pending??a.temperature),'temp')}<button data-act="plus" ${disabled}>+</button></div></div></div>${this.commandError?`<div class="notice err">${esc(this.commandError)}</div>`:''}<div class="row modes">${orderedModes.map(m=>`<button data-mode="${m}" class="${displayMode===m?'active':''}" title="${modes[m]?.[1]||m}" ${online&&supportedModes.includes(m)?'':'disabled'}>${icon(modes[m]?.[0]||'autorenew')}</button>`).join('')}</div><div class="row mode-caption"><small>${this.operationCaption(displayMode,override)}</small></div><div class="row fanmodes">${orderedFans.map(m=>`<button data-fan="${esc(m)}" class="${m===(this.fanPending?.mode??a.fan_mode)?'active':''}" ${online&&supportedFans.includes(m)?'':'disabled'}>${esc(({auto:'AUTO',low:'MIN',medium:'MED',high:'MAX'})[m]||m)}</button>`).join('')}</div><div class="energy sep"><button data-info="power"><small>Potenza istantanea</small><b>${this.energyValue('power')}</b></button><button data-info="energy"><small>Energia totale</small><b>${this.energyValue('energy')}</b></button></div>${this.config.layout==='mini'?(fanPower.partial?'<div class="row sep"><small>Ventole</small><b>'+fanPower.text+'</b></div>':''):`<div class="grid sep">${legacy?'':metric('Compressore',this.val('32002'),'32002')}${this.entityId('pressure')?(legacy?legacyPressureMetric():metric('Pressione',this.val('pressure'),'pressure')):`<div><small>Pressione</small>${pressurePair()}</div>`}${samsung&&!fans.length?metric('Stato',this.val('compressor'),'compressor'):(fanPower.partial?'<div><small>Ventole</small><b>'+fanPower.text+'</b></div>':metric('Ventole',fanPower.text,'fan_total_power'))}</div><div class="row sep">${fans.map(i=>`<span class="${this.status([`fan_${i}_10`,`fan_${i}_17`])}">${info(`fan_${i}_3`,`${icon('fan')} V${i}`)}</span>`).join('')}<button data-act="expand" aria-label="Diagnostica" aria-expanded="${this.expanded}">${icon(this.expanded?'chevron-up':'chevron-down')}</button></div>${this.expanded?`<div class="grid sep detail">${detail.filter(([n,k])=>this.entityId(k)).map(([n,k])=>metric(n,this.val(k),k)).join('')}</div>${fans.map(i=>`<div class="row fanline sep"><div><b>Ventola ${i}</b><small>${info(`fan_${i}_3`,this.val(`fan_${i}_3`))} · ${info(`fan_${i}_31`,this.val(`fan_${i}_31`))}</small><small>Allarmi: ${info(`fan_${i}_10`,this.val(`fan_${i}_10`))} / ${info(`fan_${i}_17`,this.val(`fan_${i}_17`))}</small>${this.fanAlarmText(i)}</div><button data-reset="${i}" ${this.state(`fan_${i}_reset`)?.state==='off'?'':'disabled'}>${this.state(`fan_${i}_reset`)?.state==='on'?'Reset in corso':'Reset'}</button></div>`).join('')}${this.alarmHistory()}`:''}`}${this.discoveryError?`<div class="notice">${esc(this.discoveryError)}</div>`:''}</ha-card>`;
 // Keep focus and the open controls when unrelated entities change.
 if(this.lastMarkup===markup&&this.lastClimate===c&&this.lastIds===this.ids)return;
 const template=document.createElement('template');template.innerHTML=markup;
 const sync=(parent,next)=>{let i=0;while(i<next.childNodes.length){const wanted=next.childNodes[i],current=parent.childNodes[i];if(!current){parent.append(wanted.cloneNode(true));i++;continue;}const same=current.nodeType===wanted.nodeType&&current.nodeName===wanted.nodeName&&(current.nodeType!==1||['data-act','data-mode','data-fan','data-info','data-reset','data-pressure-reset'].every(k=>current.getAttribute(k)===wanted.getAttribute(k)));if(!same){parent.replaceChild(wanted.cloneNode(true),current);i++;continue;}if(current.nodeType===1){for(const attr of Array.from(current.attributes))if(!wanted.hasAttribute(attr.name))current.removeAttribute(attr.name);for(const attr of Array.from(wanted.attributes))if(current.getAttribute(attr.name)!==attr.value)current.setAttribute(attr.name,attr.value);sync(current,wanted);}else if(current.nodeValue!==wanted.nodeValue)current.nodeValue=wanted.nodeValue;i++;}while(parent.childNodes.length>next.childNodes.length)parent.lastChild.remove();};
 sync(this.shadowRoot,template.content);
 this.lastMarkup=markup;this.lastClimate=c;this.lastIds=this.ids;
 const target={entity_id:this.config.entity};this.shadowRoot.querySelectorAll('button').forEach(b=>b.onclick=()=>{this.pointerBusy=false;clearTimeout(this.pointerTimer);const act=b.dataset.act;if(b.dataset.info){const id=b.dataset.info==='climate'?this.config.entity:this.entityId(b.dataset.info);if(id)this.dispatchEvent(new CustomEvent('hass-more-info',{detail:{entityId:id},bubbles:true,composed:true}));return;}if(b.dataset.fan&&online){this.setFanMode(b.dataset.fan);return;}if(act==='manual-toggle'){this.manualExpanded=!this.manualExpanded;this.render();return;}
 if(act==='manual-start'){this.manualAction(true);return;}
 if(act==='manual-stop'){this.manualAction(false);return;}
 if(act==='expand'){this.expanded=!this.expanded;this.render();return;}if(b.hasAttribute('data-pressure-reset')){const id=this.entityId('pressure_reset');if(legacy&&online&&id&&this.state('pressure_reset')&&!['unknown','unavailable'].includes(this.state('pressure_reset').state)&&confirm('Azzerare la pressione della Ariabox Legacy?'))this.service('switch','turn_on',{entity_id:id});return;}if(b.dataset.reset){const id=this.entityId(`fan_${b.dataset.reset}_reset`);if(id&&confirm(`Il reset può riavviare la ventola ${b.dataset.reset}. Hai verificato che la causa sia risolta e che il riavvio sia sicuro?`))this.service('switch','turn_on',{entity_id:id});return;}if(!online)return;if(b.dataset.mode){this.setMode(b.dataset.mode,'set_hvac_mode');return;}if(act==='power'){this.setMode(displayOn?'off':'__on',displayOn?'turn_off':'turn_on');return;}if(['plus','minus'].includes(act)&&Number.isFinite(a.temperature)){const step=a.target_temp_step||(legacy?1:.5);const t=Math.min(a.max_temp??30,Math.max(a.min_temp??10,(this.pending??a.temperature)+(act==='plus'?step:-step)));this.queueTemperature(t);}});const durationSelect=this.shadowRoot.querySelector('select[data-manual-duration]');
 if(durationSelect)durationSelect.onchange=()=>{this.manualDuration=durationSelect.value;};
 const select=this.shadowRoot.querySelector('select:not([data-manual-duration])');
 if(select)select.onchange=()=>this.service('climate','set_fan_mode',{...target,fan_mode:select.value});}
 modeConfirmed(state,request){return request.mode==='__on'?!!state&&!['off','unknown','unavailable'].includes(state):state===request.mode;}
 async setMode(mode,service){const entity=this.config.entity,request={mode,entity};this.modePending=request;this.commandError='';clearTimeout(this.modeTimer);this.render();this.modeTimer=setTimeout(()=>{if(this.modePending===request){this.modePending=null;this.commandError='Modalità non confermata';this.render();}},30000);try{await this._hass.callService('climate',service,{entity_id:entity,...(service==='set_hvac_mode'?{hvac_mode:mode}:{})});}catch(e){if(this.modePending===request){this.modePending=null;clearTimeout(this.modeTimer);this.commandError='Comando non riuscito: '+e.message;this.render();}}}
 async setFanMode(mode){const entity=this.config.entity;const request={mode,entity};this.fanPending=request;this.commandError='';clearTimeout(this.fanTimer);this.render();this.fanTimer=setTimeout(()=>{if(this.fanPending===request){this.fanPending=null;this.commandError='Velocità ventola non confermata';this.render();}},30000);try{await this._hass.callService('climate','set_fan_mode',{entity_id:entity,fan_mode:mode});}catch(e){if(this.fanPending===request){this.fanPending=null;clearTimeout(this.fanTimer);this.render();alert('Comando ventola non riuscito: '+e.message);}}}
 queueTemperature(t){this.pending=t;this.commandError='';clearTimeout(this.timer);clearTimeout(this.confirmTimer);this.timer=setTimeout(()=>{this.timer=null;this.flushTemperature();},300);this.render();}
 async flushTemperature(){if(this.sending||this.pending===null)return;const t=this.pending,entity=this.config.entity;this.sending=true;try{await this._hass.callService('climate','set_temperature',{entity_id:entity,temperature:t});}catch(e){if(this.pending===t){this.pending=null;this.commandError='Comando non riuscito: '+e.message;}}finally{this.sending=false;if(this.config.entity!==entity)return;if(this.pending!==null&&this.pending!==t&&!this.timer){this.flushTemperature();return;}if(this.pending===t&&!this.timer){if(Number(this._hass.states[entity]?.attributes.temperature)===t)this.pending=null;else this.confirmTimer=setTimeout(()=>{if(this.pending===t){this.pending=null;this.commandError='Setpoint non confermato';this.render();}},30000);}this.render();}}
 disconnectedCallback(){clearTimeout(this.modeTimer);this.modePending=null;clearTimeout(this.pointerTimer);this.pointerBusy=false;clearTimeout(this.fanTimer);this.fanPending=null;clearTimeout(this.timer);clearTimeout(this.confirmTimer);this.timer=null;this.pending=null;}
 getCardSize(){return this.expanded?7:4;}
 getGridOptions(){return this.config?.layout==="compact"||(!this.config?.layout&&this.config?.compact!==false)?{columns:8,min_columns:6}:{columns:12,min_columns:6};}
 static getStubConfig(hass){return {entity:Object.keys(hass.states).find(k=>k.startsWith('climate.')&&k.includes('ariabox'))||'',compact:true};}
 static getConfigElement(){return document.createElement('ariabox-card-editor');}
}
class AriaboxEditor extends HTMLElement {
 setConfig(c){this.config=c;this.render();}
 set hass(h){this._hass=h;this.render();}
 render(){
  if(!this.config||!this._hass)return;
  if(!this.pickers){
   this.innerHTML='';
   this.pickers={};this.layoutButtons={};
   const addPicker=(key,label,domain)=>{
    const p=document.createElement('ha-entity-picker');p.includeDomains=[domain];p.label=label;
    p.addEventListener('value-changed',e=>{const value=e.detail.value||'';if(value!==(this.config[key]||''))this.change({[key]:value});});
    this.pickers[key]=p;this.append(p);
   };
   addPicker('entity','Ariabox','climate');const driver=document.createElement('select');for(const [v,n] of [['auto','Automatico'],['ariabox','Ariabox'],['legacy','Ariabox Legacy'],['modbus','Modbus nativo'],['samsung','Samsung']]){const o=document.createElement('option');o.value=v;o.textContent=n;driver.append(o);}driver.setAttribute('aria-label','Driver');driver.onchange=()=>this.change({driver:driver.value});this.driverPicker=driver;this.append(driver);const outdoor=document.createElement('select');outdoor.setAttribute('aria-label','Unità esterna Samsung');outdoor.onchange=()=>this.change({outdoor_unit:outdoor.value});this.outdoorPicker=outdoor;this.append(outdoor);
   const label=document.createElement('div');label.textContent='Formato della card';label.style.margin='16px 0 8px';this.append(label);
   const group=document.createElement('div');group.setAttribute('role','group');group.setAttribute('aria-label','Formato della card');group.style.cssText='display:flex;gap:8px;margin-bottom:16px';
   for(const [v,n] of [['mini','Mini'],['compact','Compact'],['extended','Estesa']]){
    const b=document.createElement('button');b.type='button';b.textContent=n;b.style.cssText='flex:1;min-height:44px;border:1px solid var(--divider-color);border-radius:8px;font:inherit;cursor:pointer';b.onclick=()=>this.change({layout:v,compact:v!=='extended'});group.append(b);this.layoutButtons[v]=b;
   }
   this.append(group);
   addPicker('power_entity','Potenza istantanea','sensor');addPicker('energy_entity','Energia totale','sensor');addPicker('pressure_entity','Pressione','sensor');
  }
  for(const [k,p] of Object.entries(this.pickers)){p.hass=this._hass;if(p.value!==(this.config[k]||''))p.value=this.config[k]||'';}
  this.driverPicker.value=this.config.driver||'auto';const prefixes=[...new Set(Object.keys(this._hass.states).filter(k=>/^sensor\.outdoor_unit_.+_compressor_frequency$/.test(k)).map(k=>k.slice(7,-21)))];if(this.config.outdoor_unit&&!prefixes.includes(this.config.outdoor_unit))prefixes.push(this.config.outdoor_unit);const signature=JSON.stringify(prefixes);if(this.outdoorSignature!==signature){this.outdoorSignature=signature;this.outdoorPicker.replaceChildren();for(const v of ['',...prefixes]){const o=document.createElement('option');o.value=v;o.textContent=v||'Seleziona unità esterna';this.outdoorPicker.append(o);}}this.outdoorPicker.value=this.config.outdoor_unit||'';this.outdoorPicker.hidden=!['auto','samsung'].includes(this.driverPicker.value);const layout=this.config.layout||(this.config.compact===false?'extended':'compact');
  for(const [v,b] of Object.entries(this.layoutButtons)){const active=v===layout;b.setAttribute('aria-pressed',String(active));b.style.background=active?'var(--primary-color)':'var(--card-background-color)';b.style.color=active?'var(--text-primary-color,white)':'var(--primary-text-color)';}
 }
 change(p){this.config={...this.config,...p};this.render();this.dispatchEvent(new CustomEvent('config-changed',{detail:{config:this.config},bubbles:true,composed:true}));}
}
customElements.define('ariabox-card',AriaboxCard);customElements.define('ariabox-card-editor',AriaboxEditor);window.customCards=window.customCards||[];window.customCards.push({type:'ariabox-card',name:'Ariabox Compact Card',description:'Controllo e diagnostica Ariabox',preview:true});
