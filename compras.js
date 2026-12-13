/* Aba Shopping: onde comprar em cada cidade. Horários conferidos em dezembro de 2026; podem mudar. */
window.GUIA.COMPRAS = {
geral: [
  ["Imposto já vem por fora", "O preço da etiqueta não inclui o imposto, que é somado no caixa: 13% em Ontário (Toronto e Ottawa) e cerca de 15% no Quebec (5% federal + 9,975% da província)."],
  ["Não há devolução de imposto para turista", "O Canadá acabou com o reembolso de imposto para visitantes em 2007. O que se paga no caixa não volta, nem no aeroporto."],
  ["Lembrancinhas típicas", "Xarope e doces de bordo (mais baratos em mercados e supermercados do que nas lojas de suvenir), vinho de gelo (icewine), casacos e malhas Roots, botas de inverno e roupas de frio."],
  ["Bagagem na volta", "Lembre da franquia de malas da Delta e do limite de compras da Receita Federal na chegada ao Brasil."]
],
cidades: {
toronto: [
  { n: "Toronto Premium Outlets", id: "outlet", tipo: "Outlet · opcional, quando der",
    ver: "Shopping outlet a céu aberto em Halton Hills, a oeste de Toronto, com mais de 130 lojas de marca (Coach, Michael Kors, Kate Spade, Arc'teryx, Lululemon, Nike, Tommy Hilfiger) e descontos de 25% a 65%.",
    hr: "Segunda a sexta 10h–21h, sábado 9h30–21h, domingo 11h–19h.",
    como: "Uber ou táxi: 40 a 60 min do centro (C$85–110 por trecho). Há também ônibus de compras saindo da Union Station (King Tours, com reserva) ou trem GO até Lisgar + ônibus 21 de Milton.",
    dica: "Não está em nenhum dia do roteiro. Janelas possíveis: dia 3 no fim da tarde, saindo do Eaton Centre por volta das 16h30 (dá umas 3 horas de lojas até as 21h), ou trocar pelo outlet de Montreal, que tem mais dias livres. Cadastro gratuito no VIP Shopper Club dá cupons extras." },
  { n: "CF Toronto Eaton Centre", id: "eaton", tipo: "Shopping no centro",
    ver: "O maior shopping do centro, com mais de 230 lojas sob uma galeria de vidro entre a Queen e a Dundas: Simons, Aritzia, Roots, Lululemon, Apple, Nike, Zara e lojas de departamento.",
    hr: "Em geral 10h–21h (domingo fecha mais cedo). Confira no site do shopping.",
    como: "Metrô Queen ou Dundas (linha 1), com entrada direta. No dia 3 ele já está no trajeto a pé.",
    dica: "Bom para resolver roupas de frio no primeiro dia se alguém sentir falta de luva, gorro ou bota." },
  { n: "Queen Street West", id: "queenw", tipo: "Rua de lojas",
    ver: "Lojas independentes, marcas canadenses, livrarias, discos e brechós entre a University e a Spadina.",
    hr: "Lojas abrem por volta das 11h.", como: "Bonde 501 Queen. No trajeto do dia 3.", dica: "Graffiti Alley fica numa viela logo ao sul, perto da Spadina." },
  { n: "Bloor-Yorkville (Mink Mile)", id: "yorkville", tipo: "Grifes",
    ver: "As grifes internacionais na Bloor Street entre a Avenue Road e a Yonge, e butiques e galerias nas ruas de Yorkville.",
    hr: "Em geral 10h–19h.", como: "Metrô Bay ou Bloor-Yonge. No dia 2, depois do ROM.", dica: "O Manulife Centre tem acesso coberto para fugir do frio." },
  { n: "Kensington Market", id: "kensington", tipo: "Brechós e mercearias",
    ver: "Brechós, lojas de discos, especiarias, queijos e comida de vários países.",
    hr: "A partir das 11h.", como: "No trajeto do dia 3, entre a Casa Loma e a AGO.", dica: "Algumas lojas aceitam só dinheiro." },
  { n: "St. Lawrence Market", id: "stlaw", tipo: "Mercado de comida",
    ver: "Xarope de bordo, mostardas, queijos canadenses, chás e doces para levar.",
    hr: "Terça a sábado; fecha domingo e segunda.", como: "No dia 1.", dica: "Os produtos de bordo saem mais em conta aqui do que nas lojas de suvenir." },
  { n: "Rede PATH", tipo: "Galerias subterrâneas",
    ver: "Mais de 30 km de túneis com lojas e praças de alimentação ligando a Union Station aos prédios do centro financeiro.",
    hr: "Lojas em horário comercial; mais vazio no fim de semana.", como: "Entradas na Union Station, no Royal York e no Brookfield Place.", dica: "Ótimo para dias de neve forte." }
],
ottawa: [
  { n: "CF Rideau Centre", tipo: "Shopping no centro",
    ver: "Cerca de 180 lojas em vários andares, ao lado do Canal Rideau e do ByWard Market, incluindo Simons, Nike, LEGO e Apple.",
    hr: "Segunda a sábado em geral 10h–21h; domingo com horário menor.",
    como: "A poucos minutos a pé da hospedagem.", dica: "Dá para encaixar na noite do dia 5 (sábado) ou na manhã do dia 7, antes do trem." },
  { n: "ByWard Market", id: "byward", tipo: "Mercado e lojas",
    ver: "Lojas de design, artesanato, produtos de bordo e o famoso doce BeaverTails.",
    hr: "Lojas em geral 10h–18h.", como: "No dia 5.", dica: "Bom para lembrancinhas pequenas." },
  { n: "Sparks Street", tipo: "Calçadão",
    ver: "Rua só para pedestres, a uma quadra do Parlamento, com lojas e cafés.",
    hr: "Horário comercial.", como: "Entre a Elgin e a Bank, perto do Parlamento.", dica: "" }
],
quebec: [
  { n: "Quartier Petit Champlain", id: "champlain", tipo: "Lojas de artesanato",
    ver: "Artesanato quebequense, roupas de lã, joias, vidro soprado e lojas de Natal nas ruas mais antigas da cidade.",
    hr: "Em geral a partir das 10h.", como: "Funicular a partir da Terrasse Dufferin.", dica: "Preços mais altos, mas peças feitas na região." },
  { n: "Rue Saint-Jean e Rue Saint-Paul", tipo: "Ruas de lojas",
    ver: "Saint-Jean: lojas, livrarias e a mercearia J.A. Moisan, uma das mais antigas da América do Norte. Saint-Paul: antiquários na cidade baixa.",
    hr: "Horário comercial.", como: "A pé a partir da cidade alta e de Saint-Roch.", dica: "" },
  { n: "Rue Saint-Joseph (Saint-Roch)", id: "stroch", tipo: "Rua de lojas",
    ver: "A rua comercial do bairro da hospedagem, com marcas canadenses, lojas de design e cafés.",
    hr: "Horário comercial.", como: "A pé da hospedagem.", dica: "" },
  { n: "Laurier Québec e Galeries de la Capitale", tipo: "Shoppings grandes",
    ver: "Os maiores shoppings da região, fora do centro histórico. O Galeries tem até parque de diversões coberto.",
    hr: "Galeries: segunda a quarta 10h–18h, quinta e sexta 10h–21h, sábado 9h–17h, domingo 10h–17h.",
    como: "Carro ou táxi (15 a 20 min).", dica: "Só vale se precisar de algo específico; o centro tem mais charme." }
],
montreal: [
  { n: "Premium Outlets Montréal (Mirabel)", tipo: "Outlet · opcional, quando der",
    ver: "Outlet a céu aberto com cerca de 80 lojas de marca (Nike, Polo Ralph Lauren, Michael Kors, Coach, Lacoste, Aritzia).",
    hr: "Em geral 10h–21h nos dias úteis e mais cedo no fim de semana. Confira no site.",
    como: "Autoestrada 15, saída 28, cerca de 40 min do centro de carro.",
    dica: "Alternativa ao outlet de Toronto: Montreal tem mais tempo livre no roteiro." },
  { n: "Rue Sainte-Catherine", tipo: "Rua de lojas",
    ver: "A principal rua comercial da cidade, com lojas de departamento (Simons), marcas canadenses e internacionais.",
    hr: "Em geral 10h–21h; fim de semana mais cedo.", como: "Metrô McGill ou Peel.", dica: "" },
  { n: "Cidade subterrânea (RÉSO)", id: "reso", tipo: "Galerias subterrâneas",
    ver: "Shoppings ligados por túneis: Montréal Eaton Centre, Complexe Les Ailes, Place Ville Marie, Complexe Desjardins.",
    hr: "Horário comercial.", como: "Entradas pelas estações do centro.", dica: "Compras sem sair no frio." },
  { n: "Vieux-Montréal (Rue Saint-Paul)", id: "stpaul", tipo: "Lojas e galerias",
    ver: "Galerias de arte, lojas de design quebequense e suvenires na rua mais antiga da cidade.",
    hr: "Em geral a partir das 10h.", como: "A pé da hospedagem.", dica: "" },
  { n: "Marché Atwater e Marché Jean-Talon", tipo: "Mercados",
    ver: "Produtos de bordo, queijos do Quebec, cidra de gelo e geleias, bons para levar de presente.",
    hr: "Todos os dias, em geral das 8h às 18h.", como: "Metrô Lionel-Groulx (Atwater) ou Jean-Talon.", dica: "Preços melhores para xarope de bordo do que no Vieux-Montréal." }
]
}
};
