/* Pontos extras de Toronto (centro), acrescentados depois */
(() => {
const G = window.GUIA;
const novos = [
{id:"osgoode",c:"toronto",k:"a",n:"Osgoode Hall",lat:43.6522,lon:-79.3858,w:"Osgoode Hall",ver:"A fachada palladiana atrás da cerca de ferro e, por dentro, a Great Library.",h:"Sede da Ordem dos Advogados de Ontário desde 1832 e do tribunal de apelação da província.",p:"Grátis.",t:"20 min"},
{id:"cityhall",c:"toronto",k:"a",n:"Nathan Phillips Square e City Hall",lat:43.6525,lon:-79.3839,w:"Nathan Phillips Square",ver:"A prefeitura de duas torres curvas, o letreiro TORONTO e a pista de patinação gratuita do inverno.",h:"Projeto do finlandês Viljo Revell, inaugurado em 1965.",p:"Grátis; aluguel de patins à parte.",t:"45 min"},
{id:"oldcityhall",c:"toronto",k:"a",n:"Old City Hall",lat:43.6525,lon:-79.3818,w:"Old City Hall (Toronto)",ver:"A torre do relógio e a fachada de arenito em estilo românico.",h:"Prefeitura de 1899, de E. J. Lennox, o mesmo arquiteto da Casa Loma.",p:"Por fora.",t:"15 min"},
{id:"campbell",c:"toronto",k:"a",n:"Campbell House Museum",lat:43.6510,lon:-79.3870,w:"Campbell House Museum",ver:"Casa georgiana de 1822 com móveis de época.",h:"A casa mais antiga que restou da antiga York; foi deslocada inteira até a esquina atual em 1972.",p:"Conferir horário de inverno.",t:"45 min"},
{id:"fourseasons",c:"toronto",k:"a",n:"Four Seasons Centre (ópera e balé)",lat:43.6505,lon:-79.3857,w:"Four Seasons Centre",ver:"O saguão de vidro e, em alguns dias, concertos gratuitos na hora do almoço.",h:"Casa da Canadian Opera Company e do National Ballet of Canada desde 2006.",p:"Concertos do almoço gratuitos; espetáculos pagos.",t:"livre"},
{id:"textile",c:"toronto",k:"a",n:"Textile Museum of Canada",lat:43.6546,lon:-79.3871,w:"Textile Museum of Canada",ver:"Tecidos, bordados e roupas de culturas do mundo inteiro.",h:"O único museu do Canadá dedicado só a têxteis, aberto em 1975.",p:"Conferir no site.",t:"1 h"},
{id:"ocad",c:"toronto",k:"a",n:"Sharp Centre (OCAD) e Grange Park",lat:43.6530,lon:-79.3912,w:"Sharp Centre for Design",ver:"A caixa quadriculada em preto e branco suspensa sobre pernas coloridas, e o parque atrás da AGO.",h:"Prédio de 2004 do arquiteto Will Alsop para a escola de arte OCAD.",p:"Grátis (por fora).",t:"15 min"},
{id:"eaton",c:"toronto",k:"a",n:"Toronto Eaton Centre",lat:43.6544,lon:-79.3807,w:"Toronto Eaton Centre",ver:"A galeria de vidro e a revoada de gansos de Michael Snow pendurada no teto.",h:"Shopping de 1977, de Eberhard Zeidler, ligado a duas estações de metrô e ao PATH.",p:"Grátis.",t:"1 h"},
{id:"holytrinity",c:"toronto",k:"a",n:"Church of the Holy Trinity",lat:43.6545,lon:-79.3818,w:"Church of the Holy Trinity (Toronto)",ver:"Igreja anglicana de tijolo escondida atrás do Eaton Centre.",h:"Construída em 1847.",p:"Entrada livre.",t:"15 min"},
{id:"elgin",c:"toronto",k:"a",n:"Elgin e Winter Garden Theatre",lat:43.6532,lon:-79.3790,w:"Elgin and Winter Garden Theatres",ver:"Dois teatros empilhados, o de cima decorado como um jardim com folhas penduradas no teto.",h:"Inaugurados em 1913; é o último teatro de dois andares sobrepostos ainda em funcionamento no mundo.",p:"Visitas guiadas pagas em datas marcadas.",t:"1 h"},
{id:"queenw",c:"toronto",k:"a",n:"Queen Street West",lat:43.6497,lon:-79.3935,w:"Queen Street West",ver:"Lojas de rua, livrarias, brechós e cafés entre a University e a Spadina.",h:"Rua comercial do século XIX que virou o eixo da moda alternativa da cidade.",p:"Grátis.",t:"1 h"},
{id:"royalyork",c:"toronto",k:"a",n:"Fairmont Royal York",lat:43.6455,lon:-79.3832,w:"Fairmont Royal York",ver:"O saguão com teto pintado e lustres, em frente à Union Station.",h:"Hotel ferroviário de 1929, já foi o prédio mais alto do Império Britânico.",p:"Saguão livre.",t:"15 min"},
{id:"brookfield",c:"toronto",k:"a",n:"Brookfield Place (Galleria)",lat:43.6468,lon:-79.3786,w:"Brookfield Place (Toronto)",ver:"A Allen Lambert Galleria, uma abóbada branca de aço que parece uma floresta.",h:"Projeto de Santiago Calatrava, de 1992. O Hockey Hall of Fame fica no mesmo complexo.",p:"Grátis.",t:"15 min"},
{id:"postoffice",c:"toronto",k:"a",n:"Toronto's First Post Office",lat:43.6522,lon:-79.3678,w:"Toronto's First Post Office",ver:"Correio de 1833 ainda em funcionamento, com escrita a pena e carimbo à mão.",h:"Agência aberta quando Toronto ainda se chamava York; hoje é um pequeno museu que vende selos.",p:"Grátis.",t:"20 min"},
{id:"legislative",c:"toronto",k:"a",n:"Parlamento de Ontário (Queen's Park)",lat:43.6623,lon:-79.3916,w:"Ontario Legislative Building",ver:"O prédio de arenito rosa e a sala de sessões, com visita guiada.",h:"Sede do governo de Ontário desde 1893.",p:"Visita guiada gratuita.",t:"1 h"}
];
const i = G.P.findIndex(p => p.c === "ottawa");
G.P.splice(i, 0, ...novos);
const dia = n => G.DIAS.find(d => d.n === n);
dia(1).x = ["royalyork", "brookfield", "postoffice"];
dia(2).x = ["legislative"];
const d3 = dia(3);
d3.t = "Casa Loma, Kensington, AGO e centro";
d3.s = ["casaloma", "kensington", "chinatown", "ago", "ocad", "queenw", "campbell", "fourseasons", "osgoode", "cityhall", "oldcityhall", "holytrinity", "eaton", "elgin", "h_tor"];
d3.x = ["textile"];
d3.d = "Metrô até Dupont (ou táxi) para a Casa Loma, que abre às 9h30. Da Casa Loma a Kensington são 35 min a pé ladeira abaixo (ou metrô Dupont → Spadina e bonde 510). Depois tudo a pé: Chinatown e a AGO; à tarde, Grange Park, Queen West, Osgoode Hall, a prefeitura com a pista de patinação, Old City Hall e o Eaton Centre. Volta de metrô (Queen → Union) ou 20 min a pé. O outlet ficou fora do roteiro: veja a aba Shopping.";
})();
