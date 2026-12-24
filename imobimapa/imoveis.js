// LISTA DE IMÓVEIS: é só este arquivo que muda no dia a dia.
// Para adicionar: copie um bloco { ... }, troque os dados e ponha a foto na pasta "fotos".
// Para tirar do site: apague o bloco.
//
// finalidade: "Alugar", "Comprar" ou "" (vazio enquanto não souber)
// tipo:       "Casa", "Comercial", "Terreno", "Apartamento"...
// preco:      "R$ 1.800/mês" ou "" (aparece "Valor sob consulta")
// Os botões de filtro aparecem sozinhos conforme o que estiver preenchido.
const WHATSAPP = "5512991832693";

const IMOVEIS = [
  {
    titulo: "Casa com sala ampla e balcão",
    finalidade: "", tipo: "Casa", bairro: "", preco: "",
    detalhes: "Piso em porcelanato, balcão com revestimento em pedra e pendentes.",
    foto: "fotos/sala.jpg",
  },
  {
    titulo: "Casa com portão fechado",
    finalidade: "", tipo: "Casa", bairro: "", preco: "",
    detalhes: "Fachada cinza, garagem com portão fechado e cobertura de telha na entrada.",
    foto: "fotos/fachada.jpg",
  },
  {
    titulo: "Espaço com recepção",
    finalidade: "", tipo: "Comercial", bairro: "", preco: "",
    detalhes: "Balcão de atendimento em madeira, entrada envidraçada e iluminação em trilho.",
    foto: "fotos/recepcao.jpg",
  },
  {
    titulo: "Casa com frente larga",
    finalidade: "", tipo: "Casa", bairro: "", preco: "",
    detalhes: "Muro alto, portão largo de garagem, entrada separada e calçamento em pedra.",
    foto: "fotos/muro.jpg",
  },
];
