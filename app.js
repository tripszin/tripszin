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
let S, dia = hoje(), mes = C.mesDe(dia), filtro = 'tudo', busca = '', mesGraf = null, desfazer = null;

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
  const [icone, cor] = ent ? ['entrada', '#0b7285'] : CATS[l.cat] || CATS.Outros;
  const ultima = l.total && l.parcela === l.total;
  const det = [l.total ? (ultima ? `Última parcela <strong>${+l.parcela}/${+l.total}</strong>` : `Parcela ${+l.parcela}/${+l.total}`) : esc(l.cat), l.total ? '' : esc(l.forma), br(l.data)].filter(Boolean).join(' · ');
  const st = l.feito ? (ent ? 'Recebido' : 'Pago') : atr ? 'Atrasada' : l.data === dia ? (ent ? 'Hoje' : 'Vence hoje') : ent ? 'A receber' : 'A pagar';
  const acao = ent ? (l.feito ? 'Marcar como não recebido' : 'Marcar como recebido') : l.feito ? 'Marcar como não pago' : 'Marcar como pago';
  return `<div class="lin${ultima && l.feito ? ' fim' : ''}"><button class="abre" data-a="editar" data-id="${esc(l.id)}"><span class="sel" style="background:${cor}">${ic(icone)}</span><span><b>${esc(l.desc)}</b><small>${det}</small></span></button>
<div class="lado"><span class="val">${ent ? '+ ' : ''}${reais(l.valor)}</span><button class="st ${l.feito ? 'on' : atr ? 'atr' : 'pend'}" data-a="feito" data-id="${esc(l.id)}" aria-label="${st}: ${esc(l.desc)}. ${acao}"><i>${l.feito ? ic('check') : ''}</i>${st}</button></div></div>`;
}

// ---------- telas ----------
function inicio() {
  const r = C.resumoMes(S, mes, dia), atual = C.mesDe(dia), saldo = C.saldoNoMes(S, mes, dia), p = C.porDia(S, dia);
  const rotulo = mes === atual ? 'Saldo das contas' : mes > atual ? 'Saldo previsto' : 'Saldo no fim do mês';
  const pct = r.uso * 100;
  const n = r.pendentes.length;
  const faixa = r.atrasadas.length ? ['mal', 'alerta', plural(r.atrasadas.length, 'conta atrasada', 'contas atrasadas') + ` · ${reais(soma(r.atrasadas))}`]
    : n ? ['wait', 'relogio', `${plural(n, 'conta a pagar', 'contas a pagar')}, a próxima ${r.pendentes[0].data === dia ? 'vence hoje' : 'em ' + br(r.pendentes[0].data).slice(0, 5)}`]
    : r.despesas.length ? ['', 'check', 'Todas as contas pagas'] : null;
  const pagas = r.despesas.filter(l => l.feito).reverse();
  const nome = S.config.nome ? `<span>Oi, ${esc(S.config.nome)}</span>` : '';
  return `${S.exemplo ? '<div class="demo"><span>Dados de exemplo</span><button class="link" data-a="comecar">Começar com os meus</button></div>' : nome && `<div class="demo">${nome}</div>`}
<section class="hero"><div class="topo">${seletorMes()}<button class="link" data-a="contas">Contas ${ic('dir')}</button></div>
<div class="saldo"><div><p>${ic('carteira')}${rotulo}</p><div class="g val">${reais(saldo)}</div><p>Gastos do mês</p><div class="g g2 val">${reais(r.gasto)}</div></div>${capivara(r.atrasadas.length || saldo < 0 || pct > 100 ? 'preocupada' : 'feliz')}</div>
<div class="dois"><button class="vidro" data-a="filtrar" data-f="pagas"><small>${ic('check')}Pago</small><span class="val">${reais(r.pago)}</span></button><button class="vidro" data-a="filtrar" data-f="pagar"><small>${ic('relogio')}A pagar</small><span class="val">${reais(r.aPagar)}</span></button></div>
<div class="vidro ent"><div><span>Entradas do mês</span><span class="val">${reais(r.recebido)}</span></div>${r.entradas.map(e => `<div><span>${esc(e.desc)}${e.feito ? '' : ' (a receber)'}</span><span class="val">${reais(e.valor)}</span></div>`).join('')}</div>
${r.limite ? `<div class="lim"><div><span>Limite mensal: ${reais(r.limite)}</span><span>${pct.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%</span></div><div class="trilho"><i class="${pct > 100 ? 'mal' : ''}" style="width:${Math.min(100, pct)}%"></i></div></div>` : ''}
${faixa ? `<button class="faixa ${faixa[0]}" data-a="filtrar" data-f="${n ? 'pagar' : 'pagas'}">${ic(faixa[1])}<span>${faixa[2]}</span></button>` : ''}
${mes === atual ? `<div class="vidro dia"><p>Quanto posso gastar por dia sem me endividar?</p><div class="g val">${reais(p.valor)}<span>/dia</span></div><small>Próximo salário: ${br(p.salario).slice(0, 5)} · ${plural(p.dias, 'dia', 'dias')}</small><small>${p.sobra < 0 ? `Faltam ${reais(-p.sobra)} para as contas até lá` : `Após as contas a pagar: ${reais(p.sobra)}`}</small></div>` : ''}</section>
${n ? `<div class="sec"><h2>Próximas a pagar</h2><button class="link" data-a="filtrar" data-f="pagar">Ver todas ${ic('dir')}</button></div>${r.pendentes.slice(0, 4).map(linha).join('')}` : ''}
${pagas.length ? `<div class="sec"><h2>Últimas despesas</h2><button class="link" data-a="filtrar" data-f="tudo">Ver todas ${ic('dir')}</button></div>${pagas.slice(0, 6).map(linha).join('')}` : ''}
${r.despesas.length ? '' : `<div class="vazio"><p>Nenhuma despesa em ${nomeMes(mes).toLowerCase()}.</p><button class="bt" data-a="novo">${ic('mais')}Adicionar despesa</button></div>`}`;
}

function listaGastos() {
  const r = C.resumoMes(S, mes, dia), q = busca.trim().toLowerCase();
  let l = filtro === 'entradas' ? r.entradas : filtro === 'pagar' ? r.pendentes : filtro === 'pagas' ? r.despesas.filter(x => x.feito) : r.despesas;
  if (q) l = l.filter(x => `${x.desc} ${x.cat} ${x.forma}`.toLowerCase().includes(q));
  if (!l.length) return `<div class="vazio">${capivara()}<p>${q ? 'Nada encontrado com essa busca.' : filtro === 'pagar' ? 'Nada a pagar neste mês.' : 'Nada por aqui neste mês.'}</p><button class="bt" data-a="novo">${ic('mais')}Adicionar</button></div>`;
  const dias = Map.groupBy ? Map.groupBy(l, x => x.data) : l.reduce((m, x) => m.set(x.data, [...(m.get(x.data) || []), x]), new Map());
  const ordem = [...dias.keys()].sort(); if (filtro !== 'pagar') ordem.reverse();
  return `<div class="data"><span>${plural(l.length, 'lançamento', 'lançamentos')}</span><span>Total ${reais(soma(l))}</span></div>` + ordem.map(d => `<div class="data"><span>${d === dia ? 'Hoje' : maiu(dt(d).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }))}</span></div>${dias.get(d).map(linha).join('')}`).join('');
}
const gastos = () => `<div class="cab claro"><h1>Gastos</h1>${seletorMes()}</div>
<label class="busca">${ic('busca')}<input id="busca" type="search" placeholder="Buscar por nome ou categoria" aria-label="Buscar" value="${esc(busca)}"></label>
<div class="chips">${[['tudo', 'Despesas'], ['pagar', 'A pagar'], ['pagas', 'Pagas'], ['entradas', 'Entradas']].map(([f, t]) => `<button data-a="filtro" data-f="${f}" aria-pressed="${filtro === f}">${t}</button>`).join('')}</div><div id="lista">${listaGastos()}</div>`;

function analises() {
  const r = C.resumoMes(S, mes, dia), cats = C.porCategoria(r.despesas);
  const ant = C.resumoMes(S, C.somaMes(mes, -1), dia), dif = r.gasto - ant.gasto;
  const seis = [-5, -4, -3, -2, -1, 0].map(i => { const m = C.somaMes(mes, i), x = C.resumoMes(S, m, dia); return { m, e: x.recebido, d: x.gasto }; });
  const max = Math.max(1, ...seis.flatMap(x => [x.e, x.d])), foco = seis.find(x => x.m === mesGraf) || seis[5];
  return `<div class="cab claro"><h1>Análises</h1>${seletorMes()}</div>
<section class="bloco"><h2>${cats.length ? `${esc(cats[0].cat)} foi o maior gasto` : 'Sem gastos neste mês'}</h2><p>${ant.gasto && r.gasto ? `Total de ${reais(r.gasto)}, ${dif === 0 ? 'igual a' : `${reais(Math.abs(dif))} ${dif > 0 ? 'a mais' : 'a menos'} que`} ${nomeMes(C.somaMes(mes, -1)).toLowerCase()}.` : `Total de ${reais(r.gasto)}.`}</p>
${cats.map(c => `<div class="cat"><span>${ic((CATS[c.cat] || CATS.Outros)[0])}${esc(c.cat)}</span><span class="val">${reais(c.valor)}<small>${Math.round(c.valor / r.gasto * 100)}%</small></span><div class="b"><i style="width:${c.valor / cats[0].valor * 100}%"></i></div></div>`).join('')}</section>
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

const ABAS = { inicio: ['Início', 'casa', inicio], gastos: ['Gastos', 'lista', gastos], analises: ['Análises', 'barras', analises], ajustes: ['Config', 'ajustes', ajustes] };
const aba = () => (ABAS[location.hash.slice(1)] ? location.hash.slice(1) : 'inicio');
function desenhar() {
  tela.innerHTML = ABAS[aba()][2]();
  const b = Object.entries(ABAS).map(([k, [t, i]]) => `<button data-a="ir" data-t="${k}"${k === aba() ? ' aria-current="page"' : ''}>${ic(i)}${t}</button>`);
  b.splice(2, 0, `<button class="novo" data-a="novo" aria-label="Adicionar lançamento">${ic('mais')}</button>`);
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

const folhaContas = () => abrir('Contas', `${S.contas.map(c => `<div class="lin"><button class="abre" data-a="conta" data-id="${esc(c.id)}"><span class="sel" style="background:#6a1fe0">${ic('carteira')}</span><span><b>${esc(c.nome)}</b><small>Toque para editar</small></span></button><span class="val">${reais(C.saldoConta(S, c.id))}</span></div>`).join('')}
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
  mes: d => { mes = C.somaMes(mes, +d.n); mesGraf = null; desenhar(); tela.querySelector(`[data-a=mes][data-n="${d.n}"]`)?.focus(); },
  'mes-hoje': () => { mes = C.mesDe(dia); mesGraf = null; desenhar(); },
  filtrar: d => { filtro = d.f; busca = ''; ir('gastos'); },
  filtro: d => { filtro = d.f; desenhar(); tela.querySelector(`[data-f=${d.f}]`).focus(); },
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
    folha.close(); mes = C.mesDe(base.data);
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
