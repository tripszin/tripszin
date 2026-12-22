// Regras de negócio do Capim. Sem DOM: tudo aqui é testado em test/core.test.js.
// Valores em centavos (inteiros); datas em 'AAAA-MM-DD' e meses em 'AAAA-MM', sempre locais.

export const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const mesDe = data => data.slice(0, 7);
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
export const soma = lista => lista.reduce((t, l) => t + l.valor, 0);

export function somaMes(mes, n) {
  const [a, m] = mes.split('-').map(Number);
  return iso(new Date(a, m - 1 + n, 1)).slice(0, 7);
}

// Dia 31 em mês curto vira o último dia do mês.
export function dataNoMes(mes, dia) {
  const [a, m] = mes.split('-').map(Number);
  const ultimo = new Date(a, m, 0).getDate();
  return `${mes}-${String(Math.min(dia, ultimo)).padStart(2, '0')}`;
}

export function diasEntre(a, b) {
  const utc = s => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); };
  return Math.round((utc(b) - utc(a)) / 864e5);
}

export const reais = c => (c < 0 ? '-' : '') + 'R$ ' + (Math.abs(c) / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const estadoVazio = () => ({
  v: 1, exemplo: false,
  contas: [{ id: 'c1', nome: 'Conta principal', inicial: 0 }],
  lancs: [], fixas: {},
  config: { nome: '', limite: 0, diaSalario: 5 },
});

const sinal = l => (l.tipo === 'entrada' ? l.valor : -l.valor);
const movimento = lista => lista.reduce((t, l) => t + sinal(l), 0);

export function saldoConta(s, id) {
  const c = s.contas.find(x => x.id === id);
  return c.inicial + movimento(s.lancs.filter(l => l.feito && l.conta === id));
}
export const saldoAtual = s => s.contas.reduce((t, c) => t + c.inicial, 0) + movimento(s.lancs.filter(l => l.feito));

// Mês atual: saldo real. Futuro: previsão com o que está pendente. Passado: como o mês fechou.
export function saldoNoMes(s, mes, hoje) {
  const atual = mesDe(hoje);
  if (mes === atual) return saldoAtual(s);
  if (mes > atual) return saldoAtual(s) + movimento(s.lancs.filter(l => !l.feito && mesDe(l.data) <= mes));
  return s.contas.reduce((t, c) => t + c.inicial, 0) + movimento(s.lancs.filter(l => l.feito && mesDe(l.data) <= mes));
}

export function proximoSalario(dia, hoje) {
  const neste = dataNoMes(mesDe(hoje), dia);
  return neste > hoje ? neste : dataNoMes(somaMes(mesDe(hoje), 1), dia);
}

// Saldo menos tudo que vence antes do próximo salário (atrasadas inclusas), dividido pelos dias.
export function porDia(s, hoje) {
  const salario = proximoSalario(s.config.diaSalario, hoje);
  const dias = diasEntre(hoje, salario);
  const contas = s.lancs.filter(l => l.tipo === 'despesa' && !l.feito && l.data < salario);
  const sobra = saldoAtual(s) - soma(contas);
  return { salario, dias, contas, sobra, valor: Math.floor(Math.max(0, sobra) / dias) };
}

export function resumoMes(s, mes, hoje) {
  const doMes = s.lancs.filter(l => mesDe(l.data) === mes);
  const despesas = doMes.filter(l => l.tipo === 'despesa').sort((a, b) => a.data.localeCompare(b.data));
  const entradas = doMes.filter(l => l.tipo === 'entrada').sort((a, b) => a.data.localeCompare(b.data));
  const pendentes = despesas.filter(l => !l.feito);
  const gasto = soma(despesas), recebido = soma(entradas);
  const limite = s.config.limite || recebido;
  return {
    despesas, entradas, pendentes, gasto, recebido, limite,
    pago: soma(despesas.filter(l => l.feito)), aPagar: soma(pendentes),
    atrasadas: pendentes.filter(l => l.data < hoje),
    uso: limite ? gasto / limite : 0,
  };
}

export function porCategoria(despesas) {
  const m = new Map();
  for (const d of despesas) m.set(d.cat, (m.get(d.cat) || 0) + d.valor);
  return [...m].map(([cat, valor]) => ({ cat, valor })).sort((a, b) => b.valor - a.valor);
}

const MESES_FIXA = 12;

// base: lançamento sem id. rep: { modo: 'unica' | 'fixa' | 'parcelada', atual, total }
export function criar(s, base, rep = { modo: 'unica' }) {
  if (rep.modo === 'unica') { s.lancs.push({ ...base, id: uid() }); return; }
  const serie = uid(), dia = Number(base.data.slice(8)), mes = mesDe(base.data);
  const n = rep.modo === 'fixa' ? MESES_FIXA + 1 : rep.total - rep.atual + 1;
  for (let i = 0; i < n; i++) {
    const l = { ...base, id: uid(), serie, dia, data: dataNoMes(somaMes(mes, i), dia), feito: i === 0 && base.feito };
    if (rep.modo === 'parcelada') Object.assign(l, { parcela: rep.atual + i, total: rep.total });
    s.lancs.push(l);
  }
  if (rep.modo === 'fixa') s.fixas[serie] = true;
}

// Mantém os lançamentos fixos sempre 12 meses à frente.
export function estenderFixas(s, hoje) {
  const ate = somaMes(mesDe(hoje), MESES_FIXA);
  for (const serie of Object.keys(s.fixas)) {
    const itens = s.lancs.filter(l => l.serie === serie);
    if (!itens.length) { delete s.fixas[serie]; continue; }
    const ultimo = itens.reduce((a, b) => (a.data > b.data ? a : b));
    for (let m = somaMes(mesDe(ultimo.data), 1); m <= ate; m = somaMes(m, 1))
      s.lancs.push({ ...ultimo, id: uid(), data: dataNoMes(m, ultimo.dia), feito: false });
  }
}

export function editar(s, id, dados, proximas) {
  const alvo = s.lancs.find(l => l.id === id);
  const corte = alvo.data;
  if (proximas && alvo.serie) {
    const { data, feito, ...resto } = dados;
    const dia = Number(data.slice(8));
    for (const l of s.lancs)
      if (l.serie === alvo.serie && l.id !== id && l.data > corte)
        Object.assign(l, resto, { dia, data: dataNoMes(mesDe(l.data), dia) });
    alvo.dia = dia;
  }
  Object.assign(alvo, dados);
}

export function apagar(s, id, proximas) {
  const alvo = s.lancs.find(l => l.id === id);
  if (proximas && alvo.serie) {
    s.lancs = s.lancs.filter(l => !(l.serie === alvo.serie && l.data >= alvo.data));
    delete s.fixas[alvo.serie];
  } else s.lancs = s.lancs.filter(l => l.id !== id);
}

const ehData = d => typeof d === 'string' && /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(d);

// Valida um backup e devolve um estado limpo; lança erro se não servir.
export function lerBackup(texto) {
  const s = JSON.parse(texto);
  const ids = new Set((s?.contas || []).map(c => c.id));
  const ok = s?.v === 1 && ids.size && s.contas.every(c => typeof c.id === 'string' && typeof c.nome === 'string' && Number.isInteger(c.inicial))
    && Array.isArray(s.lancs) && s.lancs.every(l => typeof l.id === 'string' && typeof l.desc === 'string' && ['despesa', 'entrada'].includes(l.tipo)
      && Number.isInteger(l.valor) && l.valor > 0 && ehData(l.data) && ids.has(l.conta));
  if (!ok) throw new Error('Backup inválido');
  const c = s.config || {};
  return {
    v: 1, exemplo: !!s.exemplo, contas: s.contas, lancs: s.lancs, fixas: { ...s.fixas },
    config: {
      nome: String(c.nome || ''), limite: Number.isInteger(c.limite) && c.limite > 0 ? c.limite : 0,
      diaSalario: c.diaSalario >= 1 && c.diaSalario <= 31 ? Math.floor(c.diaSalario) : 5,
    },
  };
}

// Dados fictícios, sempre em volta da data de hoje.
export function estadoExemplo(hoje) {
  const s = estadoVazio();
  s.exemplo = true;
  s.contas = [{ id: 'c1', nome: 'Conta corrente', inicial: 0 }, { id: 'c2', nome: 'Reserva', inicial: 60000 }];
  s.config = { nome: '', limite: 0, diaSalario: 5 };
  const atual = mesDe(hoje);
  const por = (mes, dia, tipo, desc, valor, cat, forma, extra) => {
    const data = dataNoMes(mes, dia);
    s.lancs.push({ id: uid(), tipo, desc, valor, cat, forma, data, conta: 'c1', feito: data <= hoje, ...extra });
  };
  for (let i = -5; i <= 1; i++) {
    const mes = somaMes(atual, i), v = (i + 5) % 4, dez = mes.endsWith('-12');
    por(mes, 5, 'entrada', 'Salário', 420000, 'Salário', 'Pix', { serie: 'ex-sal', dia: 5 });
    if (dez) por(mes, 18, 'entrada', '13º salário', 210000, 'Salário', 'Pix');
    por(mes, 8, 'despesa', 'Conta de energia', 17240 + v * 1630, 'Contas', 'Boleto');
    por(mes, 10, 'despesa', 'Aluguel', 125000, 'Moradia', 'Pix', { serie: 'ex-alu', dia: 10 });
    por(mes, 15, 'despesa', 'Fatura do cartão', 78430 + v * 9120, 'Cartão', 'Débito');
    if (i < 1) por(mes, 21, 'despesa', 'Financiamento da moto', 48990, 'Transporte', 'Boleto', { serie: 'ex-moto', parcela: 36 + i, total: 36 });
    por(mes, 28, 'despesa', 'Internet', 9990, 'Contas', 'Boleto', { serie: 'ex-net', dia: 28 });
    if (i > 0) continue;
    por(mes, 9, 'despesa', 'Supermercado', 61280 + v * 4310, 'Alimentação', 'Débito');
    por(mes, 12, 'despesa', 'Farmácia', 5890 + v * 1200, 'Saúde', 'Pix');
    por(mes, 20, 'despesa', 'Cinema e lanche', 8600 + v * 1450, 'Lazer', 'Crédito');
    por(mes, 27, 'despesa', 'Academia', 8990, 'Saúde', 'Crédito', { serie: 'ex-aca', dia: 27 });
  }
  s.fixas = { 'ex-sal': true, 'ex-alu': true, 'ex-net': true, 'ex-aca': true };
  // Ajusta o saldo inicial para a sobra do exemplo ser plausível em qualquer dia do mês.
  s.contas[0].inicial = 45000 - porDia(s, hoje).sobra;
  return s;
}
