// LISTA DE IMÓVEIS: é só este arquivo que muda no dia a dia.
// Para adicionar: copie um bloco { ... }, troque os dados e ponha as fotos na pasta "fotos".
// Para tirar do site (vendido ou alugado): apague o bloco.
//
// finalidade: "Alugar" ou "Comprar"
// tipo:       "Casa", "Apartamento", "Comercial", "Terreno"...
// preco:      "R$ 250.000" ou "" (aparece "Valor sob consulta")
// itens:      frases curtas, na ordem de importância
// fotos:      uma ou mais; a primeira é a capa. Sem foto, o site usa um desenho.
const WHATSAPP = "5512991832693";

const IMOVEIS = [
  {
    titulo: "Casa na Rua Ten. Argemiro Pereira Marcondes",
    finalidade: "Comprar", tipo: "Casa", bairro: "", preco: "",
    itens: ["2 dormitórios, 1 suíte", "Garagem para 2 carros", "Área de lazer nos fundos", "Lavanderia"],
    fotos: ["fotos/argemiro-1.jpg"],
  },
  {
    titulo: "Casa nova na Rua Carlos Gomes",
    finalidade: "Comprar", tipo: "Casa", bairro: "Bairro da Cruz", preco: "",
    itens: ["2 quartos, 1 suíte", "Sala e cozinha", "Banheiro social", "Garagem coberta"],
    fotos: ["fotos/carlosgomes-1.jpg", "fotos/carlosgomes-2.jpg", "fotos/carlosgomes-3.jpg"],
  },
  {
    titulo: "Apartamento no Edifício Guaypacaré",
    finalidade: "Comprar", tipo: "Apartamento", bairro: "", preco: "",
    itens: ["93 m², todo reformado", "3 quartos com guarda-roupas", "2 banheiros", "Vista para a Serra da Mantiqueira", "Porteiro 24 horas"],
    fotos: ["fotos/guaypacare-1.jpg", "fotos/guaypacare-2.jpg", "fotos/guaypacare-3.jpg"],
  },
  {
    titulo: "Casa de alto padrão no Mondesir",
    finalidade: "Comprar", tipo: "Casa", bairro: "Mondesir", preco: "",
    itens: ["3 suítes", "Piscina e sauna", "Churrasqueira e forno de pizza", "Cozinha com despensa"],
    fotos: ["fotos/mondesir-1.jpg"],
  },
  {
    titulo: "Casa com móveis planejados na Vila Geny",
    finalidade: "Comprar", tipo: "Casa", bairro: "Vila Geny", preco: "R$ 480.000",
    itens: ["2 dormitórios, 1 suíte", "Móveis planejados", "Área gourmet", "Área verde nos fundos"],
    fotos: ["fotos/genyplanejada-1.jpg", "fotos/genyplanejada-2.jpg", "fotos/genyplanejada-3.jpg"],
  },
  {
    titulo: "Casa com área gourmet na Vila Geny",
    finalidade: "Comprar", tipo: "Casa", bairro: "Vila Geny", preco: "R$ 420.000",
    itens: ["2 dormitórios, 1 suíte", "Sala integrada com a cozinha", "Área gourmet", "Área verde nos fundos"],
    fotos: ["fotos/geny-1.jpg", "fotos/geny-2.jpg", "fotos/geny-3.jpg"],
  },
  {
    titulo: "Casa na Vila Brito",
    finalidade: "Comprar", tipo: "Casa", bairro: "Vila Brito", preco: "R$ 250.000",
    itens: ["2 dormitórios", "Garagem", "Lavanderia", "Perto de escola, posto de saúde e mercado"],
    fotos: ["fotos/brito-1.jpg", "fotos/brito-2.jpg", "fotos/brito-3.jpg"],
  },
  {
    titulo: "Casa no Portal dos Pássaros, fase 1",
    finalidade: "Comprar", tipo: "Casa", bairro: "Portal dos Pássaros", preco: "",
    itens: ["2 quartos, 1 suíte", "Terreno 7 x 25 m", "Garagem para 2 carros pequenos", "Sala com pé-direito em dois níveis"],
    fotos: ["fotos/passaros-1.jpg", "fotos/passaros-2.jpg", "fotos/passaros-3.jpg"],
  },
  {
    titulo: "Apartamento no Edifício Serra Azul",
    finalidade: "Alugar", tipo: "Apartamento", bairro: "", preco: "",
    itens: ["1 quarto e 1 suíte, 11º andar", "Móveis planejados", "Sacada gourmet", "Piscina e salão de festas"],
    fotos: ["fotos/serraazul-1.jpg"],
  },
  {
    titulo: "Galpão industrial na Dutra, km 51",
    finalidade: "Alugar", tipo: "Comercial", bairro: "", preco: "R$ 14,00/m²",
    itens: ["2.800 m² construídos", "Pé-direito de 8 metros", "1 doca", "Escritório de 180 m²"],
    fotos: ["fotos/galpao-1.jpg", "fotos/galpao-2.jpg", "fotos/galpao-3.jpg"],
  },
  {
    titulo: "Ponto comercial na Rua Dr. Rodrigues de Azevedo",
    finalidade: "Alugar", tipo: "Comercial", bairro: "", preco: "",
    itens: ["Amplo espaço interno", "2 banheiros", "Escritório com grades de proteção", "Reformado"],
    fotos: [],
  },
];
