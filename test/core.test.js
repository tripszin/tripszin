import test from 'node:test';
import assert from 'node:assert/strict';
import * as c from '../core.js';

const HOJE = '2026-12-21';
const d = (desc, valor, data, feito = true, extra = {}) => ({ tipo: 'despesa', desc, valor, data, feito, cat: 'Outros', forma: 'Pix', conta: 'c1', ...extra });

function dezembro() {
  const s = c.estadoVazio();
  c.criar(s, { ...d('Salário', 265000, '2026-12-05'), tipo: 'entrada' });
  c.criar(s, { ...d('13º', 265000, '2026-12-18'), tipo: 'entrada' });
  for (const [n, v, dia] of [['Carro', 128790, 21], ['Cartão A', 97865, 15], ['Cartão B', 68930, 14], ['Aluguel', 120000, 10], ['Mercado', 69890, 9], ['Energia', 21876, 8]])
    c.criar(s, d(n, v, `2026-12-${String(dia).padStart(2, '0')}`));
  return s;
}

test('resumo, saldo, limite e valor por dia batem com a tela de referência', () => {
  const s = dezembro(), r = c.resumoMes(s, '2026-12', HOJE), p = c.porDia(s, HOJE);
  assert.equal(r.gasto, 507351);
  assert.equal(r.aPagar, 0);
  assert.equal(c.saldoAtual(s), 22649);
  assert.equal((r.uso * 100).toFixed(1), '95.7');
  assert.deepEqual([p.salario, p.dias, Math.round(22649 / 15)], ['2027-01-05', 15, 1510]);
  assert.equal(p.valor, 1509); // arredonda para baixo: nunca sugere mais do que existe
});

test('por dia desconta atrasadas e o que vence antes do salário, e nunca é negativo', () => {
  const s = dezembro();
  c.criar(s, d('Atrasada', 5000, '2026-11-30', false));
  c.criar(s, d('Antes', 5000, '2027-01-04', false));
  c.criar(s, d('Depois', 5000, '2027-01-05', false));
  assert.equal(c.porDia(s, HOJE).sobra, 12649);
  c.criar(s, d('Grande', 900000, '2026-12-30', false));
  assert.equal(c.porDia(s, HOJE).valor, 0);
});

test('dia do salário', () => {
  assert.equal(c.proximoSalario(5, '2026-12-05'), '2027-01-05');
  assert.equal(c.proximoSalario(5, '2026-12-04'), '2026-12-05');
  assert.equal(c.proximoSalario(31, '2027-01-31'), '2027-02-28');
});

test('parcelas: numeração, vencimento em mês curto e só a primeira paga', () => {
  const s = c.estadoVazio();
  c.criar(s, d('TV', 1000, '2027-01-31'), { modo: 'parcelada', atual: 2, total: 5 });
  assert.deepEqual(s.lancs.map(l => [l.parcela, l.data, l.feito]), [[2, '2027-01-31', true], [3, '2027-02-28', false], [4, '2027-03-31', false], [5, '2027-04-30', false]]);
});

test('fixas se estendem sem duplicar e param depois de apagadas', () => {
  const s = c.estadoVazio();
  c.criar(s, d('Net', 1000, '2026-12-28', false), { modo: 'fixa' });
  assert.equal(s.lancs.length, 13);
  c.estenderFixas(s, HOJE); assert.equal(s.lancs.length, 13);
  c.estenderFixas(s, '2027-02-01'); assert.equal(s.lancs.length, 15);
  c.apagar(s, s.lancs[2].id, true); c.estenderFixas(s, '2027-06-01');
  assert.equal(s.lancs.length, 2);
});

test('editar as próximas não mexe nas anteriores nem no status', () => {
  const s = c.estadoVazio();
  c.criar(s, d('Net', 1000, '2026-12-28', true), { modo: 'fixa' });
  const { id, ...x } = s.lancs[1];
  c.editar(s, id, { desc: 'Fibra', valor: 2000, data: '2027-01-10', feito: true }, true);
  assert.deepEqual(s.lancs.slice(0, 3).map(l => [l.desc, l.valor, l.data, l.feito]), [['Net', 1000, '2026-12-28', true], ['Fibra', 2000, '2027-01-10', true], ['Fibra', 2000, '2027-02-10', false]]);
});

test('saldo previsto soma pendências até o mês', () => {
  const s = dezembro();
  c.criar(s, d('Jan', 10000, '2027-01-10', false));
  c.criar(s, d('Fev', 10000, '2027-02-10', false));
  assert.equal(c.saldoNoMes(s, '2027-01', HOJE), 12649);
  assert.equal(c.saldoNoMes(s, '2026-11', HOJE), 0);
});

test('backup vai e volta; lixo é recusado', () => {
  const s = c.estadoExemplo(HOJE);
  assert.deepEqual(c.lerBackup(JSON.stringify(s)), s);
  for (const ruim of ['{}', 'null', 'oi', JSON.stringify({ ...s, contas: [] }), JSON.stringify({ ...s, lancs: [{ ...s.lancs[0], data: '<b>' }] })])
    assert.throws(() => c.lerBackup(ruim));
});

test('exemplo funciona em qualquer dia do ano', () => {
  for (let i = 0; i < 366; i++) {
    const h = c.iso(new Date(2028, 0, 1 + i)), s = c.estadoExemplo(h);
    c.estenderFixas(s, h);
    assert.equal(c.porDia(s, h).sobra, 45000);
    assert.ok(c.saldoAtual(s) > 0);
  }
});
