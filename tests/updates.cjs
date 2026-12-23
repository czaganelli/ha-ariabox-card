// Run with node --test tests/updates.cjs. No network or browser required.
const assert = require('node:assert/strict');
const test = require('node:test');
const elements = {};
let renders = 0;
let html;
global.window = {};
global.customElements = {define(key, value) { elements[key] = value; }};
global.HTMLElement = class {
  attachShadow() {
    this.shadowRoot = {childNodes: [], addEventListener() {}, querySelectorAll: () => [], querySelector() {}};
  }
};
global.document = {
  createElement() {
    return {set innerHTML(value) { html = value; renders++; }, content: {childNodes: []}};
  }
};
require('../ariabox-card.js');
const Card = elements['ariabox-card'];
const settle = () => new Promise(resolve => setImmediate(resolve));
const units = ['climate.ariabox_01', 'climate.ariabox_02'];
function setup() {
  const states = {};
  const rows = [];
  for (const id of units) {
    states[id] = {entity_id:id, state:'heat', attributes:{temperature:19, current_temperature:18}};
    rows.push({entity_id:id, device_id:id, unique_id:id+'_climate'},
              {entity_id:'sensor.'+id.slice(8), device_id:id, unique_id:id+'_legacy_power'});
  }
  return {states, connection:{}, requests:0,
          async callWS() { this.requests++; return rows; }};
}

test('share only outstanding registry reads on one connection', async () => {
  const a = setup(), b = setup();
  const cards = Array.from({length:10}, (_,i) => {
    const card = new Card();
    card.setConfig({entity:units[i%2]});
    card.hass = a;
    return card;
  });
  const other = new Card();
  other.setConfig({entity:units[0]});
  other.hass = b;
  await settle();
  assert.equal(a.requests,1);
  assert.equal(b.requests,1);
  for(const card of cards)assert.equal(card.ids.legacy_power,'sensor.'+card.config.entity.slice(8));
  cards[0].setConfig({entity:units[1]});
  await settle();
  assert.equal(a.requests,2);
  assert.equal(cards[0].ids.legacy_power,'sensor.ariabox_02');
});

test('unrelated updates skip DOM, Scheduler and manual updates remain visible', async () => {
  const h=setup();
  const root='sensor.ariabox_scheduler_test_riepilogo';
  const unit=units[0];
  const detail={fase:'normale',attivo:false,gruppo:'Test'};
  h.states[root]={entity_id:root,state:'attivo',attributes:{
    gruppi:{Test:{units,vacation_temp:15}},mantenimento_dettaglio:{[unit]:detail}}};
  const card=new Card();
  card.setConfig({entity:unit,layout:'compact'});
  card.hass=h;
  await settle();
  assert.match(html,/>Normale<\/strong>/);
  const before=renders;
  h.states['sensor.other']={entity_id:'sensor.other',state:'on',attributes:{}};
  card.hass=h;
  assert.equal(renders,before);
  detail.fase='mantenimento';
  card.hass=h;
  assert.match(html,/>Mantenimento<\/strong>/);
  const id=root.replace(/_riepilogo$/,'_manuale');
  h.states[id]={entity_id:id,attributes:{forzature:{[unit]:{expires_at:null}}}};
  card.hass=h;
  assert.match(html,/>Manuale<\/strong>/);
  delete h.states[id];
  h.states[unit].state='off';
  detail.attivo=true;
  card.hass=h;
  assert.match(html,/Stby<span class="standby-temperature">15,0 °C/);
});

test('partial power in all layouts, including valid zero and kW', () => {
  for(const driver of ['legacy','ariabox'])for(const layout of ['compact','mini','extended']){
    const h=setup(), card=new Card();
    const entities={fan_total_power:'sensor.total'};
    function set(id,state,unit='W'){
      h.states[id]={entity_id:id,state,attributes:{unit_of_measurement:unit}};
    }
    for(const i of [1,2,3])entities['fan_'+i+'_31']='sensor.p'+i;
    set('sensor.total','unavailable');
    set('sensor.p1','120');set('sensor.p2','unavailable');set('sensor.p3','0.18','kW');
    card.setConfig({entity:units[0],driver,layout,entities});card.resolved=units[0];card.hass=h;
    assert.ok(html.includes('300,0 W') && html.includes('Parziale · 2/3'));
    assert.match(html,/Dati mancanti per V2/);
    set('sensor.p1','0');delete h.states['sensor.p3'];card.hass=h;
    assert.ok(html.includes('0,0 W') && html.includes('Parziale · 1/3'));
    set('sensor.p1','unknown');card.hass=h;
    assert.match(html,/Nessun dato · 0\/3/);
    set('sensor.p1','100');set('sensor.p2','0');set('sensor.p3','120');card.hass=h;
    assert.ok(!html.includes('Parziale'));
    if(layout!=='mini')assert.match(html,/220,0 W/);
  }
});

test('fan history renders time, code and reset with escaped description', () => {
 const h=setup(), card=new Card(), id='sensor.history';
 h.config={time_zone:'Europe/Rome'};
 h.states[id]={entity_id:id,state:'0',attributes:{eventi:[{
   ventola:2,reg10:4,reg17:33,inizio:'2026-12-23T09:37:44Z',fine:'2026-12-23T09:38:44Z',
   reset:'2026-12-23T09:38:10Z',tipo_reset:'manuale',esito:'rientrato'
 }]}};
 card.setConfig({entity:units[0],layout:'extended',entities:{fan_alarm_history:id},fan_alarm_labels:{'4/33':'<prova>'}});
 card.resolved=units[0];card.hass=h;
 for(const x of ['V2 · 4/33','10:37:44','Rientrato','10:38:44','Reset manuale','&lt;prova&gt;'])assert.ok(html.includes(x),x);
});

test('DDMP alarm label is available automatically in the row and journal', () => {
 const h=setup(),card=new Card(),key='sensor.alarm_history';
 const entities={fan_alarm_history:key,fan_1_10:'sensor.a1',fan_1_17:'sensor.a2'};
 h.states['sensor.a1']={entity_id:'sensor.a1',state:'4',attributes:{}};
 h.states['sensor.a2']={entity_id:'sensor.a2',state:'33',attributes:{}};
 h.states[key]={entity_id:key,state:'1',attributes:{eventi:[{
   ventola:1,reg10:4,reg17:33,inizio:'2026-12-23T09:37:44Z',descrizione:'Tensione del bus DC troppo bassa',gestione:'automatico'}]}};
 card.setConfig({entity:units[0],layout:'extended',driver:'legacy',entities});
 card.resolved=units[0];card.hass=h;
 assert.equal(html.split('Tensione del bus DC troppo bassa').length,3);
 assert.ok(html.includes('In attesa del rientro automatico'));
 h.states['sensor.a2'].state='unavailable';
 card.hass=h;
 assert.equal(html.split('Tensione del bus DC troppo bassa').length,2);
});
