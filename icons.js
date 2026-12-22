// Ícones de traço 24×24 e a capivara do Capim (desenho próprio).
const P = {
  casa: '<path d="M3 11.5 12 4l9 7.5M5.5 9.7V20h13V9.700M10 20v-5.500h4V20"/>',
  lista: '<path d="M5 3.500h14V21l-2.300-1.600L14.300 21 12 19.400 9.700 21l-2.400-1.600L5 21zM9 8.500h6M9 12.500h6"/>',
  barras: '<path d="M4 20v-6h3.500v6zM10.250 20V9h3.500v11zM16.500 20V4H20v16z"/>',
  ajustes: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.200"/><circle cx="9" cy="17" r="2.200"/>',
  mais: '<path d="M12 5v14M5 12h14"/>',
  dir: '<path d="m9 5 7 7-7 7"/>', esq: '<path d="m15 5-7 7 7 7"/>',
  fechar: '<path d="m6 6 12 12M18 6 6 18"/>',
  check: '<path d="m6 12.500 4 4 8-9"/>',
  relogio: '<path d="M12 7v5.300l3.200 2"/><circle cx="12" cy="12" r="8.500"/>',
  alerta: '<path d="M12 4 2.800 20h18.400zM12 10v4.500M12 17.300v.1"/>',
  carteira: '<path d="M4 8V6.500L16 3.500V7M3.500 7.500h17V20h-17zM20.500 11.500H15.500a2.200 2.200 0 0 0 0 4.500h5"/>',
  busca: '<circle cx="11" cy="11" r="6.500"/><path d="m16 16 4.500 4.500"/>',
  carro: '<path d="M4 12.500 6 6.500h12l2 6M3.500 12.500h17V18h-17zM5.500 18v2M18.500 18v2M7 15.300h.1M17 15.300h.1"/>',
  carrinho: '<path d="M2.500 4H5l2.300 11h11L20.500 7.500H5.800"/><circle cx="9" cy="19" r="1.300"/><circle cx="17" cy="19" r="1.300"/>',
  cartao: '<path d="M3 6h18v12.500H3zM3 10h18M6.500 15h4"/>',
  raio: '<path d="M13 3 5.500 13.500H11L10 21l8-11h-5.700z"/>',
  saude: '<path d="M12 20S3.500 15 3.500 9.200A4.400 4.400 0 0 1 12 7.500a4.400 4.400 0 0 1 8.500 1.700C20.500 15 12 20 12 20z"/>',
  lazer: '<path d="M3 7h18v3.500a1.800 1.800 0 0 0 0 3.500v3H3v-3a1.800 1.800 0 0 0 0-3.500zM14 7.500v9"/>',
  livro: '<path d="M12 6.500C9.500 4.800 6 4.600 3.500 5.200v13.300c2.500-.6 6-.4 8.500 1.300 2.500-1.700 6-1.900 8.500-1.300V5.200C18 4.600 14.500 4.800 12 6.500zM12 6.500v13"/>',
  repete: '<path d="M5 11a7 7 0 0 1 12-4l2.500 2.500M19.500 5v4.500H15M19 13a7 7 0 0 1-12 4l-2.500-2.500M4.500 19v-4.500H9"/>',
  outros: '<path d="M4 4h7l9 9-7 7-9-9zM8 8h.1"/>',
  entrada: '<path d="M12 4v11M7 10.500l5 5 5-5M4.500 20h15"/>',
};
export const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P[n] || P.outros}</svg>`;

export const CATS = {
  Moradia: ['casa', '#23863f'], Alimentação: ['carrinho', '#c2410c'], Contas: ['raio', '#a16207'],
  Transporte: ['carro', '#0f766e'], Cartão: ['cartao', '#7527e8'], Saúde: ['saude', '#c81e5b'],
  Lazer: ['lazer', '#b0269c'], Educação: ['livro', '#1d5fd1'], Assinaturas: ['repete', '#4f46c8'], Outros: ['outros', '#5b5570'],
};
export const CATS_ENTRADA = ['Salário', 'Freela', 'Vendas', 'Outros'];

export function capivara(humor = 'feliz') {
  const olhos = humor === 'preocupada'
    ? '<g fill="#2b1710"><circle cx="55" cy="47" r="4"/><circle cx="87" cy="47" r="4"/></g><path d="m48 37 10 -4M94 37l-10-4" stroke="#2b1710" stroke-width="3" stroke-linecap="round"/>'
    : '<path d="M49 48q6-8 12 0M81 48q6-8 12 0" fill="none" stroke="#2b1710" stroke-width="3.500" stroke-linecap="round"/>';
  const boca = humor === 'preocupada' ? 'M64 80q7-6 14 0' : 'M62 76q9 8 18 0';
  return `<svg class="capi" viewBox="0 0 142 160" aria-hidden="true">
<ellipse cx="71" cy="152" rx="46" ry="6" fill="#2a0a66" opacity=".35"/>
<path d="M25 118c0-34 18-54 46-54s46 20 46 54c0 24-18 34-46 34s-46-10-46-34z" fill="#a8683c"/>
<path d="M44 122c0-20 10-32 27-32s27 12 27 32c0 17-10 26-27 26s-27-9-27-26z" fill="#c98d5b"/>
<ellipse cx="50" cy="149" rx="14" ry="7" fill="#6d3f22"/><ellipse cx="92" cy="149" rx="14" ry="7" fill="#6d3f22"/>
<circle cx="37" cy="24" r="10" fill="#8a5230"/><circle cx="105" cy="24" r="10" fill="#8a5230"/><circle cx="37" cy="25" r="5" fill="#d9a07a"/><circle cx="105" cy="25" r="5" fill="#d9a07a"/>
<path d="M30 52c0-24 14-38 41-38s41 14 41 38c0 26-13 42-41 42S30 78 30 52z" fill="#b97846"/>
<path d="M47 72c0-13 8-20 24-20s24 7 24 20-9 19-24 19-24-6-24-19z" fill="#8a5230"/>
<path d="M60 61q11-5 22 0-2 9-11 9t-11-9z" fill="#3a2016"/><path d="${boca}" fill="none" stroke="#3a2016" stroke-width="3" stroke-linecap="round"/>
<circle cx="41" cy="62" r="6" fill="#f08c7a" opacity=".65"/><circle cx="101" cy="62" r="6" fill="#f08c7a" opacity=".65"/>${olhos}
<path d="M71 15c-2-8 3-13 11-13 0 8-4 12-11 13zM71 15c0-6-4-10-11-9 1 6 5 9 11 9z" fill="#4fd17b"/>
<rect x="43" y="102" width="56" height="38" rx="7" fill="#5b16cf"/><rect x="43" y="102" width="56" height="38" rx="7" fill="none" stroke="#a978ff" stroke-width="2"/>
${humor === 'preocupada' ? '<path d="M71 110v13M71 131v.1" stroke="#fff" stroke-width="5" stroke-linecap="round"/>' : '<path d="m60 121 8 8 14-15" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'}
<ellipse cx="41" cy="119" rx="8" ry="11" fill="#8a5230"/><ellipse cx="101" cy="119" rx="8" ry="11" fill="#8a5230"/></svg>`;
}
