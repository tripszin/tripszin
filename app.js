import * as C from './core.js';
import { ic, CATS, CATS_ENTRADA, capivara } from './icons.js';

const CHAVE = 'capim:v1';
const $ = s => document.querySelector(s);
const tela = $('#tela'), folha = $('#folha');
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const { reais, soma } = C;
const hoje = () => C.iso(new Date());
const dt = s => new Date(+s.slice(0, 4), +s.slice(5, 7) - 1, +(s.slice(8) || 1));
const maiu = s => s[0].toUpperCase() + s.slice(1);
const nomeMes = m => maiu(dt(m).toLocaleDateString('pt-BR', { month: 'long' }));
const curto = m => dt(m).toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '');
const br = s => s.split('-').reverse().join('/');
const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;

// ---------- estado ----------
let S, dia = hoje(), mes = C.mesDe(dia), filtro = 'tudo', busca = '', mesGraf = null, desfazer = null, diaSel = null;

function carregar() {
  let bruto = null;
  try { bruto = localStorage.getItem(CHAVE); } catch { /* sem armazenamento: segue em memória */ }
  if (bruto) {
    try { return C.lerBackup(bruto); } catch {
      try { localStorage.setItem(CHAVE + ':corrompido', bruto); } catch { /* idem */ }
    }
  }
  return C.estadoExemplo(dia);
}
function salvar() {
  try { localStorage.setItem(CHAVE, JSON.stringify(S)); return true; } catch { return false; }
}
function mudar(fn, msg) {
  const antes = JSON.stringify(S);
  fn();
  const ok = salvar();
  desenhar();
  desfazer = () => { S = JSON.parse(antes); salvar(); desenhar(); };
  avisar(ok ? msg : 'Não deu para salvar neste aparelho', ok);
}
let relogio;
function avisar(msg, comDesfazer) {
  $('#aviso').innerHTML = `<div><span>${esc(msg)}</span>${comDesfazer ? '<button data-a="desfazer">Desfazer</button>' : ''}</div>`;
  clearTimeout(relogio);
  relogio = setTimeout(() => { $('#aviso').innerHTML = ''; }, 5000);
}

// ---------- pedaços ----------
const seletorMes = () => `<div class="mes"><button data-a="mes" data-n="-1" aria-label="Mês anterior">${ic('esq')}</button><button class="m" data-a="mes-hoje" title="Voltar ao mês atual">${nomeMes(mes)} ${mes.slice(0, 4)}</button><button data-a="mes" data-n="1" aria-label="Próximo mês">${ic('dir')}</button></div>`;

function linha(l) {
  const ent = l.tipo === 'entrada', atr = !l.feito && l.data < dia && !ent;
  const ultima = l.total && l.parcela === l.total;
  const st = l.feito ? (ent ? 'Recebido' : 'Pago') : atr ? 'Atrasada' : l.data === dia ? (ent ? 'Cai hoje' : 'Vence hoje') : ent ? 'A receber' : 'A pagar';
  const acao = ent ? (l.feito ? 'Marcar como não recebido' : 'Marcar como recebido') : l.feito ? 'Marcar como não pago' : 'Marcar como pago';
  const det = [l.feito ? '' : `<em class="${atr ? 'atr' : ''}">${st}</em>`, l.total ? `${ultima ? 'última parcela' : 'parcela'} ${+l.parcela}/${+l.total}` : esc(l.cat), esc(l.forma)].filter(Boolean).join(' · ');
  return `<div class="lin${l.feito ? ' ok' : ''}"><button class="abre" data-a="editar" data-id="${esc(l.id)}"><span class="folhinha${atr ? ' atr' : ''}"><strong>${+l.data.slice(8)}</strong>${curto(C.mesDe(l.data))}</span><span><b>${esc(l.desc)}</b><small>${det}</small></span><span class="val">${ent ? '+' : ''}${reais(l.valor)}</span></button>
<button class="tic" data-a="feito" data-id="${esc(l.id)}" aria-pressed="${!!l.feito}" aria-label="${st}: ${esc(l.desc)}. ${acao}" title="${acao}"><i>${ic('check')}</i></button></div>`;
}

// O pasto: um tufo por dia até o salário, mais alto quanto maior a folga; placas nos dias com conta.
const chao = x => 34 + 2 * (x / 100) * (1 - x / 100) * 44; // mesma parábola do <path> do morro
function pasto(p, humor) {
  const media = (S.config.limite || C.resumoMes(S, C.mesDe(dia), dia).recebido) / 30;
  const folga = p.sobra <= 0 ? 0 : media ? Math.min(1, p.valor / media * 1.4) : 1;
  const x = d => 32 + d / p.dias * 57;
  const porData = new Map();
  for (const c of p.contas) { const d = Math.max(0, C.diasEntre(dia, c.data)); porData.set(d, (porData.get(d) || 0) + 1); }
  const pe = d => `left:${x(d).toFixed(1)}%;bottom:${chao(x(d)).toFixed(1)}%`;
  const tufos = Array.from({ length: p.dias }, (_, d) => `<svg class="tufo${folga < .15 ? ' seco' : ''}" viewBox="0 0 20 30" preserveAspectRatio="none" style="${pe(d)};height:${Math.round(14 + folga * 30 + (d * 7 % 5) * 2)}px"><path d="M8 30Q7 14 2 7q8 6 8 14Q10 8 13 0q1 11 0 20 1-7 6-10-5 8-5 20z"/></svg>`).join('');
  const placas = [...porData].map(([d, n]) => `<span class="placa${d % 2 && (porData.has(d - 1) || porData.has(d + 1)) ? ' alta' : ''}" style="${pe(d)}">${n > 1 ? n : ''}</span>`).join('');
  return `<div class="pasto" role="img" aria-label="${plural(p.dias, 'dia', 'dias')} até o salário, com ${plural(p.contas.length, 'conta', 'contas')} no caminho"><span class="sol"></span><svg class="morro" viewBox="0 0 100 100" preserveAspectRatio="none"><path class="m1" d="M0 34Q30 5 62 40T100 30V100H0z"/><path class="m2" d="M0 66Q50 22 100 66V100H0z"/></svg>${tufos}${placas}<div class="bicho" style="bottom:${chao(16) - 5}%">${capivara(humor)}</div><span class="rot" style="left:5%">hoje</span><span class="rot" style="right:5%">salário ${br(p.salario).slice(0, 5)}</span></div>`;
}

// ---------- telas ----------
const topo = () => `<div class="topo">${seletorMes()}<button class="eng" data-a="ir" data-t="ajustes" aria-label="Configurações">${ic('ajustes')}</button></div>`;

function inicio() {
  const r = C.resumoMes(S, mes, dia), atual = mes === C.mesDe(dia), saldo = C.saldoNoMes(S, mes, dia), p = C.porDia(S, dia);
  const pct = r.uso * 100, passou = r.gasto - r.limite, base = Math.max(r.limite, r.gasto, 1);
  const humor = r.atrasadas.length || saldo < 0 || passou > 0 || (atual && p.sobra < 0) ? 'preocupada' : 'feliz';
  const pagas = r.despesas.filter(l => l.feito).reverse(), n = r.pendentes.length, nm = nomeMes(mes).toLowerCase(), sal = br(p.salario).slice(0, 5);
  const cena = atual
    ? `<p>${p.sobra < 0 ? 'Hoje é melhor não gastar' : 'Hoje dá para gastar'}</p><div class="g val">${reais(p.valor)}</div><p>${p.sobra < 0 ? `Faltam ${reais(-p.sobra)} para as contas até ${sal}` : `por dia, ${p.dias === 1 ? 'o salário cai amanhã' : `nos ${p.dias} dias até o salário`}`}</p>${pasto(p, humor)}`
    : `<p>${mes > C.mesDe(dia) ? `Previsão para o fim de ${nm}` : `Como ${nm} terminou`}</p><div class="g val">${reais(saldo)}</div><p>somando todas as contas</p><div class="pasto"><span class="sol"></span><svg class="morro" viewBox="0 0 100 100" preserveAspectRatio="none"><path class="m1" d="M0 34Q30 5 62 40T100 30V100H0z"/><path class="m2" d="M0 66Q50 22 100 66V100H0z"/></svg><div class="bicho" style="left:36%;bottom:47%">${capivara(humor)}</div></div>`;
  return `<section class="cena">${topo()}${S.exemplo ? '<div class="demo"><span>Dados de exemplo</span><button data-a="comecar">Usar os meus</button></div>' : S.config.nome ? `<div class="demo"><span>Oi, ${esc(S.config.nome)}</span></div>` : ''}${cena}</section>
${r.atrasadas.length ? `<button class="alerta" data-a="filtrar" data-f="pagar">${ic('alerta')}<span>${plural(r.atrasadas.length, 'conta atrasada', 'contas atrasadas')}, ${reais(soma(r.atrasadas))}</span>${ic('dir')}</button>` : ''}
${atual ? `<section class="soma"><button data-a="contas"><span>Tenho nas contas</span><span class="val">${reais(saldo)}</span></button><button data-a="filtrar" data-f="pagar"><span>${p.contas.length ? `${plural(p.contas.length, 'conta', 'contas')} até ${sal}` : `Nenhuma conta até ${sal}`}</span><span class="val">${p.contas.length ? '− ' : ''}${reais(soma(p.contas))}</span></button><div><span>${p.sobra < 0 ? 'Falta' : 'Fica livre'}</span><span class="val">${reais(Math.abs(p.sobra))}</span></div></section>` : ''}
<section class="mesada"><h2>${r.limite ? `${pct.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}% do limite de ${nm}` : `Gastos de ${nm}`}</h2><p>${reais(r.gasto)}${r.limite ? ` de ${reais(r.limite)}` : ''}</p>
<div class="pilha"><i class="pg" style="width:${r.pago / base * 100}%"></i><i class="ap" style="width:${r.aPagar / base * 100}%"></i></div>
<div class="tres"><button data-a="filtrar" data-f="pagas"><span><i class="pg"></i>Pago</span><b class="val">${reais(r.pago)}</b></button><button data-a="filtrar" data-f="pagar"><span><i class="ap"></i>A pagar</span><b class="val">${reais(r.aPagar)}</b></button><button data-a="filtrar" data-f="entradas"><span>Entradas</span><b class="val">${reais(r.recebido)}</b></button></div>${passou > 0 && r.limite ? `<p class="erro">Passou ${reais(passou)} do limite.</p>` : ''}</section>
${n ? `<div class="sec"><h2>No caminho</h2>${n > 4 ? `<button class="link" data-a="filtrar" data-f="pagar">Ver as ${n}</button>` : ''}</div>${r.pendentes.slice(0, 4).map(linha).join('')}` : ''}
${pagas.length ? `<div class="sec"><h2>${n ? 'Já paguei' : 'Tudo pago'}</h2><button class="link" data-a="filtrar" data-f="tudo">Ver extrato</button></div>${pagas.slice(0, 4).map(linha).join('')}` : ''}
${r.despesas.length ? '' : `<div class="vazio"><p>Nenhuma despesa em ${nm}.</p><button class="bt" data-a="novo">${ic('mais')}Adicionar despesa</button></div>`}`;
}

function listaGastos() {
  const r = C.resumoMes(S, mes, dia), q = busca.trim().toLowerCase();
  let l = filtro === 'entradas' ? r.entradas : filtro === 'pagar' ? r.pendentes : filtro === 'pagas' ? r.despesas.filter(x => x.feito) : r.despesas;
  if (diaSel) l = l.filter(x => x.data === diaSel);
  if (q) l = l.filter(x => `${x.desc} ${x.cat} ${x.forma}`.toLowerCase().includes(q));
  if (!l.length) return `<div class="vazio">${capivara()}<p>${q ? 'Nada encontrado com essa busca.' : filtro === 'pagar' ? 'Nada a pagar aqui.' : 'Nada por aqui.'}</p><button class="bt" data-a="novo">${ic('mais')}Adicionar</button></div>`;
  if (filtro !== 'pagar') l = [...l].reverse();
  return `<div class="data"><span>${diaSel ? `Dia ${+diaSel.slice(8)}` : plural(l.length, 'lançamento', 'lançamentos')}</span><span>${reais(soma(l))}</span></div>${l.map(linha).join('')}`;
}
function calendario() {
  const r = C.resumoMes(S, mes, dia), itens = filtro === 'entradas' ? r.entradas : filtro === 'pagar' ? r.pendentes : filtro === 'pagas' ? r.despesas.filter(x => x.feito) : r.despesas;
  const total = +C.dataNoMes(mes, 31).slice(8), vazios = dt(mes).getDay();
  return `<div class="cal">${[...'DSTQQSS'].map(x => `<small>${x}</small>`).join('')}${'<span></span>'.repeat(vazios)}${Array.from({ length: total }, (_, i) => {
    const d = C.dataNoMes(mes, i + 1), l = itens.filter(x => x.data === d), c = d === dia ? ' class="hj"' : '';
    return l.length ? `<button data-a="dia" data-d="${d}"${c} aria-pressed="${diaSel === d}" aria-label="Dia ${i + 1}: ${plural(l.length, 'lançamento', 'lançamentos')}, ${reais(soma(l))}">${i + 1}<span>${l.slice(0, 3).map(x => `<i class="${x.feito ? 'pg' : 'ap'}"></i>`).join('')}</span></button>` : `<span${c}>${i + 1}</span>`;
  }).join('')}</div>`;
}
const gastos = () => `<div class="cab"><h1>Extrato</h1>${seletorMes()}</div>${calendario()}
<div class="chips">${[['tudo', 'Despesas'], ['pagar', 'A pagar'], ['pagas', 'Pagas'], ['entradas', 'Entradas']].map(([f, t]) => `<button data-a="filtro" data-f="${f}" aria-pressed="${filtro === f}">${t}</button>`).join('')}</div>
<label class="busca">${ic('busca')}<input id="busca" type="search" placeholder="Buscar por nome ou categoria" aria-label="Buscar" value="${esc(busca)}"></label><div id="lista">${listaGastos()}</div>`;

function analises() {
  const r = C.resumoMes(S, mes, dia), cats = C.porCategoria(r.despesas);
  const ant = C.resumoMes(S, C.somaMes(mes, -1), dia), dif = r.gasto - ant.gasto;
  const seis = [-5, -4, -3, -2, -1, 0].map(i => { const m = C.somaMes(mes, i), x = C.resumoMes(S, m, dia); return { m, e: x.recebido, d: x.gasto }; });
  const max = Math.max(1, ...seis.flatMap(x => [x.e, x.d])), foco = seis.find(x => x.m === mesGraf) || seis[5];
  return `<div class="cab"><h1>Análises</h1>${seletorMes()}</div>
<section class="bloco"><h2>${cats.length ? `${esc(cats[0].cat)} foi o maior gasto` : 'Sem gastos neste mês'}</h2><p>${ant.gasto && r.gasto ? `Total de ${reais(r.gasto)}, ${dif === 0 ? 'igual a' : `${reais(Math.abs(dif))} ${dif > 0 ? 'a mais' : 'a menos'} que`} ${nomeMes(C.somaMes(mes, -1)).toLowerCase()}.` : `Total de ${reais(r.gasto)}.`}</p>
${cats.map(c => `<div class="cat"><span>${ic(CATS[c.cat] || CATS.Outros)}${esc(c.cat)}</span><span class="val">${reais(c.valor)}<small>${Math.round(c.valor / r.gasto * 100)}%</small></span><div class="b"><i style="width:${c.valor / cats[0].valor * 100}%"></i></div></div>`).join('')}</section>
<section class="bloco"><h2>Entradas e gastos em 6 meses</h2><p>${nomeMes(foco.m)}: ${foco.e >= foco.d ? 'sobraram' : 'faltaram'} ${reais(Math.abs(foco.e - foco.d))}</p>
<div class="leg"><span><i class="e"></i>Entradas ${reais(foco.e)}</span><span><i class="d"></i>Gastos ${reais(foco.d)}</span></div>
<div class="graf">${seis.map(x => `<button data-a="graf" data-m="${x.m}" aria-pressed="${x === foco}" aria-label="${nomeMes(x.m)}: entradas ${reais(x.e)}, gastos ${reais(x.d)}" title="${nomeMes(x.m)}: entradas ${reais(x.e)}, gastos ${reais(x.d)}"><i class="e" style="height:${x.e / max * 94}%"></i><i class="d" style="height:${x.d / max * 94}%"></i></button>`).join('')}</div><div class="eixo">${seis.map(x => `<span>${curto(x.m)}</span>`).join('')}</div>
<details><summary>Ver em tabela</summary><table><tr><th>Mês</th><th>Entradas</th><th>Gastos</th></tr>${seis.map(x => `<tr><td>${curto(x.m)}</td><td>${reais(x.e)}</td><td>${reais(x.d)}</td></tr>`).join('')}</table></details></section>`;
}

const ajustes = () => `<div class="cab"><h1>Config</h1></div>
<section class="bloco"><h2>Seu mês</h2><form data-f="config">
<label class="campo">Seu nome<input id="nome" name="nome" maxlength="30" autocomplete="given-name" value="${esc(S.config.nome)}"></label>
<label class="campo">Dia do salário<input id="dia" name="dia" type="number" inputmode="numeric" min="1" max="31" required value="${S.config.diaSalario}"></label>
<label class="campo">Limite mensal de gastos<input id="limite" name="limite" data-din inputmode="numeric" value="${S.config.limite ? reais(S.config.limite) : ''}" placeholder="Igual às entradas do mês"></label>
<button class="bt">Salvar</button></form></section>
<section class="bloco"><h2>Contas</h2><p>Bancos, carteira e reserva que somam no saldo.</p><button class="bt leve" data-a="contas">Ver contas</button></section>
<section class="bloco"><h2>Backup</h2><p>Os dados ficam só neste aparelho. Copie o backup e guarde em um lugar seguro.</p><button class="bt leve" data-a="copiar">Copiar backup</button><button class="bt leve" data-a="restaurar">Restaurar backup</button></section>
<section class="bloco"><h2>Recomeçar</h2><p>Apaga os lançamentos e as contas deste aparelho.</p><button class="bt mal" data-a="comecar">Começar do zero</button></section>`;

const ABAS = { inicio: ['Hoje', 'sol', inicio], gastos: ['Extrato', 'calendario', gastos], analises: ['Análises', 'barras', analises], ajustes: ['Config', 'ajustes', ajustes] };
const aba = () => (ABAS[location.hash.slice(1)] ? location.hash.slice(1) : 'inicio');
function desenhar() {
  tela.innerHTML = ABAS[aba()][2]();
  tela.className = aba();
  const b = Object.entries(ABAS).slice(0, 3).map(([k, [t, i]]) => `<button data-a="ir" data-t="${k}"${k === aba() ? ' aria-current="page"' : ''}>${ic(i)}${t}</button>`);
  b.push(`<button class="novo" data-a="novo" aria-label="Adicionar lançamento">${ic('mais')}</button>`);
  $('#nav').innerHTML = b.join('');
}
function ir(t) { if (aba() === t) desenhar(); else location.hash = t; scrollTo(0, 0); }

// ---------- folhas ----------
function abrir(titulo, html) {
  folha.innerHTML = `<div class="corpo"><div class="dt"><h2 id="folha-t">${titulo}</h2><button data-a="fechar" aria-label="Fechar">${ic('fechar')}</button></div>${html}</div>`;
  if (!folha.open) folha.showModal();
  folha.scrollTop = 0;
}
const opcoes = (lista, sel) => lista.map(o => { const [v, t] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}"${v === sel ? ' selected' : ''}>${esc(t)}</option>`; }).join('');

function folhaLanc(l) {
  const novo = !l;
  l ||= { tipo: filtro === 'entradas' && aba() === 'gastos' ? 'entrada' : 'despesa', desc: '', valor: 0, data: mes === C.mesDe(dia) ? dia : mes + '-01', cat: '', forma: 'Pix', conta: S.contas[0].id, feito: mes === C.mesDe(dia) };
  const cats = tipo => { const x = tipo === 'entrada' ? CATS_ENTRADA : Object.keys(CATS); return l.cat && l.tipo === tipo && !x.includes(l.cat) ? [...x, l.cat] : x; };
  const formas = ['Pix', 'Débito', 'Crédito', 'Boleto', 'Dinheiro']; if (!formas.includes(l.forma)) formas.push(l.forma);
  abrir(novo ? 'Novo lançamento' : 'Editar lançamento', `<form data-f="lanc" data-id="${esc(l.id)}" style="padding:0">
${novo ? `<div class="chips"><button type="button" data-a="tipo" data-t="despesa" aria-pressed="${l.tipo === 'despesa'}">Despesa</button><button type="button" data-a="tipo" data-t="entrada" aria-pressed="${l.tipo === 'entrada'}">Entrada</button></div>` : ''}<input type="hidden" name="tipo" value="${l.tipo}">
<label class="campo">Valor<input class="grande" name="valor" data-din inputmode="numeric" placeholder="R$ 0,00" value="${l.valor ? reais(l.valor) : ''}"></label>
<label class="campo">Descrição<input name="desc" maxlength="60" autocomplete="off" value="${esc(l.desc)}" placeholder="Ex.: Supermercado"></label>
<div class="dois"><label class="campo">Categoria<select name="cat">${opcoes(cats(l.tipo), l.cat)}</select></label><label class="campo"><span id="rot-data">${l.tipo === 'entrada' ? 'Data' : 'Vencimento'}</span><input name="data" type="date" required value="${l.data}"></label>
<label class="campo">Forma<select name="forma">${opcoes(formas, l.forma)}</select></label><label class="campo">Conta<select name="conta">${opcoes(S.contas.map(c => [c.id, c.nome]), l.conta)}</select></label></div>
${novo ? `<label class="campo">Repetição<select name="modo">${opcoes([['unica', 'Só desta vez'], ['fixa', 'Todo mês'], ['parcelada', 'Parcelada']], 'unica')}</select></label>
<div class="dois" id="parc" hidden><label class="campo">Parcela atual<input name="atual" type="number" inputmode="numeric" min="1" max="480" value="1"></label><label class="campo">Total de parcelas<input name="total" type="number" inputmode="numeric" min="2" max="480" value="12"></label></div>` : ''}
<label class="marca"><input type="checkbox" name="feito"${l.feito ? ' checked' : ''}><span id="rot-feito">${l.tipo === 'entrada' ? 'Já recebi' : 'Já paguei'}</span></label>
${!novo && l.serie ? '<label class="marca"><input type="checkbox" name="proximas"><span>Mudar também os próximos meses</span></label>' : ''}
<p class="erro" role="alert"></p><button class="bt">${novo ? 'Adicionar' : 'Salvar'}</button>
${novo ? '' : `<button type="button" class="bt mal" data-a="apagar" data-id="${esc(l.id)}">Apagar${l.serie ? ' só este' : ''}</button>${l.serie ? `<button type="button" class="bt mal" data-a="apagar" data-p="1" data-id="${esc(l.id)}">Apagar este e os próximos</button>` : ''}`}</form>`);
  if (novo) folha.querySelector('[name=valor]').focus();
}

const folhaContas = () => abrir('Contas', `${S.contas.map(c => `<div class="lin"><button class="abre" data-a="conta" data-id="${esc(c.id)}"><span class="folhinha">${ic('carteira')}</span><span><b>${esc(c.nome)}</b><small>Toque para editar</small></span></button><span class="val">${reais(C.saldoConta(S, c.id))}</span></div>`).join('')}
<div class="data"><span>Total</span><span class="val">${reais(C.saldoAtual(S))}</span></div><button class="bt leve" data-a="conta">${ic('mais')}Nova conta</button>`);

function folhaConta(id) {
  const c = S.contas.find(x => x.id === id), saldo = c ? C.saldoConta(S, id) : 0;
  const usada = S.lancs.some(l => l.conta === id);
  abrir(c ? 'Editar conta' : 'Nova conta', `<form data-f="conta" data-id="${esc(id)}" style="padding:0"><label class="campo">Nome<input name="nome" maxlength="30" value="${esc(c?.nome)}" placeholder="Ex.: Carteira"></label>
<label class="campo">Saldo hoje<input class="grande" name="saldo" data-din inputmode="numeric" placeholder="R$ 0,00" value="${saldo ? reais(Math.abs(saldo)) : ''}"></label>
<label class="marca"><input type="checkbox" name="neg"${saldo < 0 ? ' checked' : ''}>Está no negativo</label><p class="erro" role="alert"></p><button class="bt">Salvar</button>
${c && S.contas.length > 1 ? (usada ? '<p class="campo"><small>Para apagar esta conta, mova ou apague os lançamentos dela antes.</small></p>' : `<button type="button" class="bt mal" data-a="apagar-conta" data-id="${esc(id)}">Apagar conta</button>`) : ''}</form>`);
}

const folhaComecar = () => abrir('Vamos começar', `<form data-f="comecar" style="padding:0"><p>${S.exemplo ? 'Os dados de exemplo saem e entram os seus.' : 'Isso apaga todos os seus lançamentos e contas atuais.'}</p>
<label class="campo">Seu nome (opcional)<input name="nome" maxlength="30" autocomplete="given-name"></label>
<label class="campo">Quanto você tem hoje na conta?<input class="grande" name="saldo" data-din inputmode="numeric" placeholder="R$ 0,00"></label>
<div class="dois"><label class="campo">Salário<input name="salario" data-din inputmode="numeric" placeholder="R$ 0,00"></label><label class="campo">Dia que cai<input name="dia" type="number" inputmode="numeric" min="1" max="31" required value="5"></label></div>
<p class="erro" role="alert"></p><button class="bt${S.exemplo ? '' : ' mal'}">${S.exemplo ? 'Começar' : 'Apagar tudo e começar'}</button></form>`);

const folhaRestaurar = () => abrir('Restaurar backup', `<form data-f="restaurar" style="padding:0"><label class="campo">Cole aqui o texto do backup<textarea name="texto" spellcheck="false"></textarea><small>Os dados atuais serão trocados pelos do backup.</small></label><p class="erro" role="alert"></p><button class="bt">Restaurar</button></form>`);

// ---------- ações ----------
const centavos = t => Number(String(t).replace(/\D/g, '').slice(0, 11));
const acoes = {
  ir: d => ir(d.t),
  mes: d => { mes = C.somaMes(mes, +d.n); mesGraf = diaSel = null; desenhar(); tela.querySelector(`[data-a=mes][data-n="${d.n}"]`)?.focus(); },
  'mes-hoje': () => { mes = C.mesDe(dia); mesGraf = diaSel = null; desenhar(); },
  filtrar: d => { filtro = d.f; busca = ''; diaSel = null; ir('gastos'); },
  dia: d => { diaSel = diaSel === d.d ? null : d.d; desenhar(); tela.querySelector(`[data-d="${d.d}"]`)?.focus(); },
  filtro: d => { filtro = d.f; diaSel = null; desenhar(); tela.querySelector(`[data-f=${d.f}]`).focus(); },
  graf: d => { mesGraf = d.m; desenhar(); tela.querySelector(`[data-m="${d.m}"]`).focus(); },
  novo: () => folhaLanc(),
  editar: d => folhaLanc(S.lancs.find(l => l.id === d.id)),
  feito: d => { const l = S.lancs.find(x => x.id === d.id); mudar(() => { l.feito = !l.feito; }, l.feito ? 'Marcado como pendente' : l.tipo === 'entrada' ? 'Entrada recebida' : 'Conta paga'); },
  apagar: d => { folha.close(); mudar(() => C.apagar(S, d.id, d.p), 'Apagado'); },
  tipo: d => {
    const f = folha.querySelector('form'), ent = d.t === 'entrada';
    f.tipo.value = d.t;
    f.cat.innerHTML = opcoes(ent ? CATS_ENTRADA : Object.keys(CATS));
    f.querySelectorAll('[data-a=tipo]').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === d.t));
    $('#rot-data').textContent = ent ? 'Data' : 'Vencimento'; $('#rot-feito').textContent = ent ? 'Já recebi' : 'Já paguei';
  },
  contas: folhaContas, conta: d => folhaConta(d.id), comecar: folhaComecar, restaurar: folhaRestaurar,
  'apagar-conta': d => { folha.close(); mudar(() => { S.contas = S.contas.filter(c => c.id !== d.id); }, 'Conta apagada'); },
  fechar: () => folha.close(),
  desfazer: () => { desfazer?.(); desfazer = null; $('#aviso').innerHTML = ''; },
  copiar: async () => {
    const t = JSON.stringify(S);
    try { await navigator.clipboard.writeText(t); avisar('Backup copiado'); } catch {
      abrir('Copiar backup', `<label class="campo">Selecione e copie o texto<textarea readonly>${esc(t)}</textarea></label>`); folha.querySelector('textarea').select();
    }
  },
};
const envios = {
  lanc: (f, v, falha) => {
    const base = { tipo: v.tipo, desc: v.desc.trim() || v.cat, valor: centavos(v.valor), cat: v.cat, forma: v.forma, conta: v.conta, data: v.data, feito: !!v.feito };
    if (!base.valor) return falha('Informe o valor.', f.valor);
    if (f.dataset.id) { folha.close(); return mudar(() => C.editar(S, f.dataset.id, base, v.proximas), 'Alterações salvas'); }
    const atual = +v.atual, total = +v.total;
    if (v.modo === 'parcelada' && !(atual >= 1 && total >= 2 && atual <= total && total <= 480)) return falha('Confira os números das parcelas.', f.atual);
    folha.close(); mes = C.mesDe(base.data); diaSel = null;
    mudar(() => C.criar(S, base, { modo: v.modo, atual, total }), v.tipo === 'entrada' ? 'Entrada adicionada' : 'Despesa adicionada');
  },
  conta: (f, v, falha) => {
    const nome = v.nome.trim(); if (!nome) return falha('Dê um nome para a conta.', f.nome);
    const alvo = centavos(v.saldo) * (v.neg ? -1 : 1), id = f.dataset.id;
    mudar(() => {
      if (id) { const c = S.contas.find(x => x.id === id); c.nome = nome; c.inicial += alvo - C.saldoConta(S, id); } else S.contas.push({ id: C.uid(), nome, inicial: alvo });
    }, 'Conta salva');
    folhaContas();
  },
  config: (f, v) => mudar(() => { S.config = { nome: v.nome.trim(), diaSalario: +v.dia, limite: centavos(v.limite) }; }, 'Configurações salvas'),
  comecar: (f, v) => {
    folha.close();
    mudar(() => {
      S = C.estadoVazio(); S.config.nome = v.nome.trim(); S.config.diaSalario = +v.dia; S.contas[0].inicial = centavos(v.saldo);
      // Começa no próximo salário: o deste mês, se já caiu, está no saldo informado.
      if (centavos(v.salario)) C.criar(S, { tipo: 'entrada', desc: 'Salário', valor: centavos(v.salario), cat: 'Salário', forma: 'Pix', conta: 'c1', data: C.proximoSalario(+v.dia, dia), feito: false }, { modo: 'fixa' });
      mes = C.mesDe(dia);
    }, 'Tudo pronto');
    ir('inicio');
  },
  restaurar: (f, v, falha) => {
    let novo; try { novo = C.lerBackup(v.texto); } catch { return falha('Esse texto não é um backup do Capim.', f.texto); }
    folha.close(); mudar(() => { S = novo; C.estenderFixas(S, dia); }, 'Backup restaurado');
  },
};

document.addEventListener('click', e => {
  if (e.target === folha) return folha.close();
  const b = e.target.closest('[data-a]'); if (b) acoes[b.dataset.a](b.dataset);
});
document.addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target, p = f.querySelector('.erro');
  envios[f.dataset.f](f, Object.fromEntries(new FormData(f)), (m, campo) => { p.textContent = m; campo.focus(); });
});
document.addEventListener('input', e => {
  const t = e.target;
  const erro = t.form?.querySelector('.erro'); if (erro) erro.textContent = '';
  if ('din' in t.dataset) { const c = centavos(t.value); t.value = c ? reais(c) : ''; }
  if (t.id === 'busca') { busca = t.value; $('#lista').innerHTML = listaGastos(); }
  if (t.name === 'modo') $('#parc').hidden = t.value !== 'parcelada';
});
addEventListener('hashchange', () => { desenhar(); scrollTo(0, 0); });
// App aberto de um dia para o outro: atualiza atrasos e dias até o salário.
document.addEventListener('visibilitychange', () => {
  if (document.hidden || hoje() === dia) return;
  if (mes === C.mesDe(dia)) mes = C.mesDe(hoje());
  dia = hoje(); C.estenderFixas(S, dia); salvar(); desenhar();
});
// Outra aba salvou: usa o estado mais novo em vez de sobrescrever.
addEventListener('storage', e => { if (e.key === CHAVE && e.newValue) { S = carregar(); desfazer = null; desenhar(); } });

S = carregar();
C.estenderFixas(S, dia);
if (!S.exemplo) salvar();
desenhar();
if ('serviceWorker' in navigator && self === top) navigator.serviceWorker.register('sw.js').catch(() => {});
