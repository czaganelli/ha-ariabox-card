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
