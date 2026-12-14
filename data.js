/* Conteúdo público do guia. Dados pessoais (endereços exatos, códigos) NÃO ficam aqui:
   entram pelo link pessoal e ficam só no aparelho. */
window.GUIA = (() => {
const CIDADES = {
  toronto: { nome: "Toronto", datas: "2 a 5/mar", centro: [-79.387, 43.648], zoom: 13.2,
    resumo: "A maior cidade do Canadá, com cerca de 3 milhões de habitantes na cidade e 6 milhões na região. Metade da população nasceu fora do país, e isso aparece na comida e nos bairros. Fica na margem norte do lago Ontário; o centro financeiro, a CN Tower e a Union Station ficam a poucas quadras do lago.",
    dicas: ["O PATH liga Union Station, Hockey Hall of Fame e dezenas de prédios por túneis aquecidos: use nos dias de vento.", "Metrô, bonde e ônibus da TTC aceitam pagamento por aproximação do cartão de crédito.", "Imposto de 13% (HST) é somado no caixa; o preço na etiqueta vem sem ele."],
    bairros: [["Harbourfront e CityPlace", "Orla do lago, CN Tower, aquário. É onde fica a hospedagem."], ["Old Town e St. Lawrence", "O núcleo do século XIX, mercado e Distillery."], ["Yorkville e Bloor", "ROM, Bata Shoe Museum e lojas de grife."], ["Kensington e Chinatown", "Comida barata do mundo todo, ao lado da AGO."]] },
  ottawa: { nome: "Ottawa", datas: "5 a 7/mar", centro: [-75.697, 45.426], zoom: 14,
    resumo: "A capital federal, escolhida em 1857 pela rainha Vitória como meio-termo entre Toronto, Montreal e Quebec. É uma cidade de cerca de 1 milhão de habitantes, bilíngue na prática: do outro lado do rio Ottawa já é Gatineau, no Quebec. O centro turístico é compacto: Parlamento, canal Rideau, ByWard Market e os museus cabem numa caminhada curta.",
    dicas: ["Tudo do sábado fica a até 15 minutos a pé do hotel.", "Ônibus e o O-Train (OC Transpo) aceitam pagamento por aproximação.", "Se o canal Rideau estiver congelado e aberto, a pista passa ao lado do hotel."],
    bairros: [["Parliament Hill", "Os prédios do governo sobre o penhasco do rio."], ["ByWard Market", "Mercado, bares e o BeaverTails original."], ["Sussex Drive", "Galeria Nacional, Casa da Moeda e a basílica."]] },
  quebec: { nome: "Quebec", datas: "7 a 10/mar", centro: [-71.211, 46.812], zoom: 14,
    resumo: "Fundada em 1608, é uma das cidades mais antigas da América do Norte e a única ao norte do México que ainda tem a muralha inteira. A cidade velha (Vieux-Québec) é Patrimônio da UNESCO desde 1985 e se divide em alta, sobre o penhasco, e baixa, à beira do rio São Lourenço. Fala-se francês; o inglês é entendido no centro turístico.",
    dicas: ["Entre a cidade alta e a baixa: funicular ou a escada Casse-Cou. Com gelo, prefira o funicular.", "Imposto: 5% federal + 9,975% do Quebec, somados no caixa.", "Bom dia é bonjour; obrigado é merci. Começar em francês abre portas."],
    bairros: [["Haute-Ville", "Château Frontenac, basílica, Séminaire, muralhas."], ["Basse-Ville", "Petit-Champlain, Place Royale, Musée de la civilisation."], ["Saint-Roch", "Bairro moderno da cidade baixa, onde fica a hospedagem."]] },
  montreal: { nome: "Montreal", datas: "10 a 14/mar", centro: [-73.565, 45.503], zoom: 13.4,
    resumo: "Segunda maior cidade do Canadá e a maior cidade de língua francesa das Américas. Fica numa ilha do rio São Lourenço, com o Mont Royal no meio. Ville-Marie, o núcleo francês, nasceu em 1642 onde hoje está o Vieux-Montréal; o centro moderno e a rue Sherbrooke ficam ao pé do morro. No inverno a vida desce para os 30 km de túneis do RÉSO.",
    dicas: ["Na ilha de Montreal é proibido virar à direita no sinal vermelho, ao contrário do resto do Quebec.", "Metrô STM: compre bilhete na máquina da estação.", "Bagel em Montreal é cozido em água com mel e assado em forno a lenha: é outro bicho."],
    bairros: [["Vieux-Montréal", "Ruas de pedra, basílica, porto antigo. Hospedagem fica na borda oeste."], ["Centre-ville", "Rue Sainte-Catherine, museus da Sherbrooke, RÉSO."], ["Plateau e Mile End", "Escadas em caracol, bagels, Schwartz's."], ["Hochelaga", "Parque Olímpico, Biodôme, Jardim Botânico."]] }
};

const PAIS = {
  resumo: [
    ["Território", "Segundo maior país do mundo em área (quase 10 milhões de km²), com 10 províncias e 3 territórios. A maior parte da população vive a menos de 200 km da fronteira com os EUA."],
    ["Governo", "Monarquia constitucional parlamentar. O chefe de Estado é o rei Charles III, representado pelo governador-geral; quem governa é o primeiro-ministro, escolhido pela Câmara dos Comuns em Ottawa."],
    ["Línguas", "Inglês e francês são oficiais no país. Ontário funciona em inglês; no Quebec o francês é a língua oficial da província, das placas e do comércio."],
    ["Moeda", "Dólar canadense (CAD). Moedas apelidadas: loonie (1 dólar, com uma ave mergulhã) e toonie (2 dólares). Não existe moeda de 1 centavo; o troco em dinheiro é arredondado."],
    ["Fuso", "Todas as cidades da viagem estão no fuso do Leste. Até 13/mar ficam 2 horas atrás de Brasília; a partir de 14/mar, com o horário de verão, 1 hora atrás."],
    ["Tomadas", "Tipo A e B, 110–120 V, as mesmas dos EUA. Leve adaptador: o plugue brasileiro de três pinos redondos não entra."]
  ],
  historia: [
    ["Antes dos europeus", "Povos indígenas (Primeiras Nações, inuítes e, mais tarde, os métis) vivem no território há milhares de anos. Os nomes Canadá (kanata, aldeia em iroquoiano), Ottawa, Quebec (kébec, onde o rio se estreita) e Toronto vêm de línguas indígenas."],
    ["1534–1608", "Jacques Cartier sobe o São Lourenço em 1534. Em 1608 Samuel de Champlain funda Quebec, e começa a Nova França, que vive do comércio de peles de castor."],
    ["1642", "Fundação de Ville-Marie, a futura Montreal, por Paul de Chomedey de Maisonneuve."],
    ["1759–1763", "Na batalha das Planícies de Abraão, em Quebec, os britânicos vencem os franceses. Em 1763 a França cede a colônia, mas os quebequenses mantêm língua, religião e direito civil francês."],
    ["1812–1814", "Guerra com os EUA. Tropas americanas incendeiam York, a atual Toronto; o canal Rideau é construído depois, como rota militar segura."],
    ["1867", "Confederação: Ontário, Quebec, Nova Escócia e Nova Brunswick formam o Domínio do Canadá em 1º de julho, hoje feriado nacional. Ottawa vira a capital."],
    ["1965", "Adotada a bandeira da folha de bordo."],
    ["1982", "A Constituição passa a ser alterada só no Canadá, com a Carta de Direitos e Liberdades."],
    ["1980 e 1995", "Dois plebiscitos sobre a independência do Quebec. No segundo, o não venceu por pouco mais de 1 ponto percentual."]
  ],
  curiosidades: [
    "O Quebec produz a maior parte do xarope de bordo do mundo; março é justamente a época da colheita da seiva, a temporada das cabanes à sucre.",
    "Poutine, batata frita com queijo coalho e molho, nasceu no interior do Quebec nos anos 1950.",
    "Gorjeta de 15 a 20% é esperada em restaurante, táxi e cabeleireiro. A maquininha já sugere as porcentagens.",
    "O hóquei no gelo é o esporte nacional de inverno; o Hockey Hall of Fame, em Toronto, guarda a Stanley Cup.",
    "Tim Hortons é a cafeteria nacional: peça um double-double (café com duas doses de creme e duas de açúcar).",
    "Em Toronto, ao virar à direita no sinal vermelho, o carro pode seguir; na ilha de Montreal, não.",
    "Emergência: 911, em todo o país."
  ],
  entrada: "Brasileiros podem entrar de avião com uma eTA (autorização eletrônica) em vez de visto se tiverem visto americano válido ou visto canadense dos últimos 10 anos. Como vocês passam por Atlanta, precisam do visto americano de qualquer forma. Confira as regras atuais no site do governo do Canadá antes de embarcar."
};

/* clima histórico aproximado de março (médias, °C) */
const CLIMA = { toronto: [5, -3], ottawa: [3, -7], quebec: [1, -10], montreal: [3, -6] };

/* k: a atração · e estação/transporte · h hospedagem · s saída do centro (carro/táxi)
   w: título da página na Wikipedia (inglês) usado para buscar a foto */
const P = [
/* TORONTO */
{id:"h_tor",c:"toronto",k:"h",priv:"tor",n:"Hospedagem (CityPlace)",lat:43.6398,lon:-79.3962,w:"CityPlace, Toronto",h:"Apartamento em CityPlace, entre a Spadina e a Bathurst, a poucas quadras da CN Tower e do lago.",hr:"Check-in 16h, checkout 11h."},
{id:"yyz",c:"toronto",k:"e",n:"Aeroporto Pearson (YYZ), Terminal 3",lat:43.6874,lon:-79.6185,q:"Toronto Pearson Terminal 3",w:"Toronto Pearson International Airport",h:"O maior aeroporto do Canadá. A Delta opera no Terminal 3; o trem UP Express sai do Terminal 1, ligado ao T3 pelo Terminal Link, trem gratuito de poucos minutos.",p:"Terminal Link: grátis."},
{id:"sixt_yyz",c:"toronto",k:"e",n:"Sixt (aeroporto): retirada do carro",lat:43.6952,lon:-79.6305,q:"Sixt, 3061 Orlando Dr, Mississauga",w:"Toronto Pearson International Airport",h:"Loja fora do terminal. Do T3, trem Terminal Link até a estação Viscount; no térreo, telefone de cortesia ao lado da escada rolante chama a van preta da Sixt (3 a 5 min).",p:"Reserva feita (Priceline). Loja: +1 437 253 6999.",hr:"Retirada ter 2/mar às 12h."},
{id:"sixt_tor",c:"toronto",k:"e",n:"Sixt (centro): devolução do carro",lat:43.6458,lon:-79.3879,q:"Sixt, 200 Wellington St W, Toronto",w:"Toronto",h:"Loja no centro, a cerca de 10 min a pé do Airbnb e perto da CN Tower e da Union Station.",p:"Devolução incluída na reserva.",hr:"Devolução qua 3/mar até as 12h (confirmem o horário da loja)."},
{id:"union",c:"toronto",k:"e",n:"Union Station",lat:43.6453,lon:-79.3806,w:"Union Station (Toronto)",ver:"O grande salão de pedra (Great Hall) e o acesso ao PATH.",h:"Estação Beaux-Arts de 1927, o maior nó de transporte do Canadá: UP Express, VIA Rail, trens GO e metrô.",hr:"Dia 4: trem VIA #646 às 16h38 para Ottawa."},
{id:"stlaw",c:"toronto",k:"a",n:"St. Lawrence Market",lat:43.6487,lon:-79.3716,w:"St. Lawrence Market",ver:"O sanduíche de peameal bacon (lombo curado empanado em fubá), queijos e as bancas do piso inferior.",h:"Há mercado nesse quarteirão desde 1803. O prédio sul incorpora a antiga prefeitura de 1845.",p:"Entrada livre.",hr:"Fecha domingo e segunda.",t:"1 h"},
{id:"distillery",c:"toronto",k:"a",n:"Distillery District",lat:43.6503,lon:-79.3596,w:"Distillery District",ver:"Ruas de tijolo vermelho, lojas, cafés e a chocolateria Soma.",h:"A destilaria Gooderham & Worts, aberta em 1832, chegou a ser a maior do mundo no fim do século XIX. Os galpões formam o maior conjunto de arquitetura industrial vitoriana da América do Norte.",p:"Entrada livre.",t:"1 h"},
{id:"hhof",c:"toronto",k:"a",n:"Hockey Hall of Fame",lat:43.6469,lon:-79.3773,w:"Hockey Hall of Fame",ver:"A Stanley Cup no salão do antigo banco, sob a cúpula de vitral; simuladores de chute e goleiro.",h:"O museu do hóquei ocupa um banco de 1885 na esquina da Yonge com a Front. A taça fica ali quando não está viajando com o time campeão.",p:"Adulto C$25–30; 4 a 13 anos C$15–20 (o site mostra valores diferentes; confira na bilheteria).",hr:"10h–17h. Sem guarda-volumes.",t:"2 h"},
{id:"ferry",c:"toronto",k:"e",n:"Jack Layton Ferry Terminal",lat:43.6402,lon:-79.3755,w:"Jack Layton Ferry Terminal",ver:"A balsa municipal para Ward's Island, única rota de inverno.",h:"As balsas para as ilhas existem desde 1833.",p:"Ida e volta: adulto C$9,57; 2 a 14 anos C$4,51.",hr:"Só com céu limpo. Ingresso comprado no balcão vale só no dia.",t:"15 min de barco"},
{id:"wards",c:"toronto",k:"a",n:"Ward's Island (vista do skyline)",lat:43.6318,lon:-79.3539,w:"Ward's Island",ver:"O cartão-postal: CN Tower e os prédios do centro vistos do outro lado da baía.",h:"As ilhas eram uma península de areia até as tempestades de 1858 abrirem o canal. Ward's tem casinhas de moradores e quase nada aberto no inverno.",p:"Grátis (paga só a balsa).",hr:"Sem restaurante aberto e com mais vento: fiquem cerca de 1 hora.",t:"1 h"},
{id:"rom",c:"toronto",k:"a",n:"Royal Ontario Museum (ROM)",lat:43.6677,lon:-79.3948,w:"Royal Ontario Museum",plan:"rom",ver:"Galeria de dinossauros, Bat Cave, múmias egípcias, a sala de aves e a fachada de cristal.",h:"Aberto em 1914, é o maior museu do Canadá. A fachada angulosa de Daniel Libeskind, o Michael Lee-Chin Crystal, foi acrescentada em 2007.",p:"Adulto a partir de C$26 (o preço muda por data; comprar antes sai mais barato).",hr:"10h–17h30.",t:"3 h"},
{id:"gardiner",c:"toronto",k:"a",n:"Gardiner Museum",lat:43.6681,lon:-79.3930,w:"Gardiner Museum",ver:"Cerâmica pré-colombiana, porcelana europeia e peças contemporâneas.",h:"Aberto em 1984 a partir da coleção do casal George e Helen Gardiner.",p:"Adulto C$18; até 18 anos grátis. Quarta grátis depois das 16h.",t:"1 h"},
{id:"bata",c:"toronto",k:"a",n:"Bata Shoe Museum",lat:43.6673,lon:-79.4000,w:"Bata Shoe Museum",ver:"De sandálias egípcias a sapatos de celebridades, em 4.500 anos de história.",h:"Criado em 1995 com a coleção de Sonja Bata, quase 14 mil peças. O prédio de Raymond Moriyama lembra uma caixa de sapato.",p:"Adulto C$16; 5 a 17 anos C$5; família (2 adultos + até 4 crianças) C$39.",hr:"Seg–sáb 10h–17h, dom 12h–17h.",t:"1 h 30"},
{id:"yorkville",c:"toronto",k:"a",n:"Yorkville",lat:43.6709,lon:-79.3929,w:"Yorkville, Toronto",ver:"Lojas, galerias e cafés em casas vitorianas.",h:"Nos anos 1960 era o reduto boêmio e folk, onde tocaram Joni Mitchell e Neil Young.",p:"Grátis.",t:"1 h"},
{id:"cntower",c:"toronto",k:"a",n:"CN Tower",lat:43.6426,lon:-79.3871,w:"CN Tower",ver:"O piso de vidro a 342 m e o restaurante giratório 360.",h:"Concluída em 1976, com 553 metros, foi a estrutura livre mais alta do mundo por mais de 30 anos.",p:"Adulto C$45 comprado antes (C$47 no dia); 6 a 13 anos C$32. Jantar no 360: consumo mínimo de C$75 por adulto e C$40 por criança de 4 a 12, e já inclui subir e o mirante.",hr:"Reservar o 360.",t:"2 h"},
{id:"ripleys",c:"toronto",k:"a",n:"Ripley's Aquarium",lat:43.6424,lon:-79.3860,w:"Ripley's Aquarium of Canada",ver:"O túnel com esteira por baixo de tubarões e raias, as águas-vivas e o tanque de toque.",h:"Aberto em 2013, é o maior aquário coberto do Canadá, com o túnel subaquático mais longo da América do Norte.",p:"Adulto cerca de C$46 + impostos; depois das 17h fica mais barato.",t:"2 h"},
{id:"casaloma",c:"toronto",k:"a",n:"Casa Loma",lat:43.6780,lon:-79.4094,w:"Casa Loma",ver:"Torres, salões, passagens secretas, o túnel até as cocheiras e os carros antigos.",h:"Castelo de 1911–1914 do financista Henry Pellatt, que enriqueceu levando a energia de Niagara a Toronto e perdeu a casa por dívidas nos anos 1920.",p:"Adulto cerca de C$45 + impostos; 4 a 13 anos cerca de C$30.",hr:"9h30–17h, última entrada 16h.",t:"2 h"},
{id:"kensington",c:"toronto",k:"a",n:"Kensington Market",lat:43.6547,lon:-79.4005,w:"Kensington Market",ver:"Brechós, mercearias, empanadas, tacos e cafés.",h:"Bairro de imigrantes desde o começo do século XX: judeus do Leste Europeu, depois portugueses, caribenhos, latinos e asiáticos. Sítio Histórico Nacional desde 2006.",p:"Grátis.",t:"1 h"},
{id:"chinatown",c:"toronto",k:"a",n:"Chinatown (Spadina)",lat:43.6529,lon:-79.3980,w:"Chinatown, Toronto",ver:"Dim sum, padarias chinesas e mercados ao longo da Spadina.",h:"Uma das maiores Chinatowns da América do Norte.",p:"Grátis.",t:"1 h"},
{id:"ago",c:"toronto",k:"a",n:"Art Gallery of Ontario (AGO)",lat:43.6536,lon:-79.3925,w:"Art Gallery of Ontario",plan:"ago",ver:"Group of Seven, Tom Thomson, a maior coleção pública de Henry Moore, Rubens e a escada em espiral de Gehry.",h:"Fundada em 1900. A reforma de 2008 é de Frank Gehry, que cresceu a poucas quadras dali.",p:"Adulto C$30; 10 a 17 anos C$15.",hr:"10h30–17h.",t:"2 h 30"},
{id:"outlet",c:"toronto",k:"s",n:"Toronto Premium Outlets",lat:43.5853,lon:-79.8310,q:"Toronto Premium Outlets, 13850 Steeles Ave W, Halton Hills",w:"Toronto Premium Outlets",ver:"Outlet a céu aberto com marcas americanas e canadenses.",h:"Fica em Halton Hills, cerca de 40 minutos a oeste do centro.",p:"Grátis. Uber ou táxi cerca de C$85–110 por trecho.",hr:"Até 21h nos dias úteis.",t:"4 h"},
/* OTTAWA */
{id:"ott_vstn",c:"ottawa",k:"e",n:"Estação de Ottawa (VIA Rail)",lat:45.4166,lon:-75.6517,q:"Ottawa Train Station, 200 Tremblay Rd",w:"Ottawa station",h:"Estação modernista de 1966, a leste do centro. Chegada do trem #646 às 20h52 do dia 5; saída do #24 às 10h13 do dia 7."},
{id:"h_ott",c:"ottawa",k:"h",priv:"ott",n:"DoubleTree by Hilton Ottawa Downtown",lat:45.4262,lon:-75.6885,q:"DoubleTree by Hilton Ottawa Downtown, 33 Nicholas Street, Ottawa",w:"Rideau Centre",h:"Hotel na Nicholas Street, ao lado do Rideau Centre e do canal, a poucos minutos a pé do ByWard Market e do Parlamento.",hr:"A reservar: tarifa Hilton Honors cotada em C$441,75 com impostos pelas duas noites."},
{id:"parl",c:"ottawa",k:"a",n:"Parliament Hill",lat:45.4236,lon:-75.7009,w:"Parliament Hill",ver:"Os prédios góticos sobre o rio, a chama do centenário e a visita guiada ao West Block.",h:"O Centre Block original queimou em 1916; só a biblioteca circular sobreviveu. A Peace Tower ficou pronta em 1927. Desde 2019 o Centre Block está em reforma, e a Câmara funciona no West Block.",p:"Visita guiada gratuita (reservar).",t:"1 h 30"},
{id:"bytown",c:"ottawa",k:"a",n:"Bytown Museum e canal Rideau",lat:45.4253,lon:-75.6977,w:"Bytown Museum",ver:"As eclusas em degrau entre o Parlamento e o Château Laurier.",h:"O prédio de pedra mais antigo de Ottawa (1827) serviu de depósito na construção do canal Rideau, obra do coronel John By de 1826 a 1832. A cidade se chamou Bytown até 1855. O canal é Patrimônio da UNESCO.",p:"Museu: conferir no site. Eclusas: grátis.",t:"45 min"},
{id:"laurier",c:"ottawa",k:"a",n:"Château Laurier",lat:45.4256,lon:-75.6951,w:"Château Laurier",ver:"O saguão e o Zoé's Lounge.",h:"Hotel ferroviário inaugurado em 1912. O empresário que o encomendou, Charles Melville Hays, morreu no Titanic dias antes da abertura.",p:"Entrada livre; consumo no lounge.",t:"1 h"},
{id:"gallery",c:"ottawa",k:"a",n:"National Gallery of Canada",lat:45.4295,lon:-75.6989,w:"National Gallery of Canada",plan:"ngc",ver:"A maior coleção de arte canadense, a capela da Rideau Street remontada dentro do prédio, arte inuíte e a aranha Maman na entrada.",h:"Prédio de vidro e granito de Moshe Safdie, aberto em 1988.",p:"Conferir no site. Grátis às quintas, 17h–20h.",t:"2 h 30"},
{id:"mint",c:"ottawa",k:"a",n:"Royal Canadian Mint",lat:45.4327,lon:-75.6981,w:"Royal Canadian Mint",ver:"A visita guiada de 45 minutos pela fabricação de moedas de coleção e barras de ouro.",h:"Funciona neste prédio de ar de fortaleza desde 1908. As moedas do dia a dia são feitas em Winnipeg.",p:"Visita: adulto C$14 + impostos (tarifa 2026).",hr:"Reservar a visita.",t:"1 h"},
{id:"nd_ott",c:"ottawa",k:"a",n:"Basílica de Notre-Dame",lat:45.4297,lon:-75.6962,w:"Notre-Dame Cathedral Basilica, Ottawa",ver:"A abóbada azul-escura com estrelas douradas.",h:"A igreja mais antiga de Ottawa, iniciada em 1841.",p:"Entrada livre.",t:"30 min"},
{id:"byward",c:"ottawa",k:"a",n:"ByWard Market",lat:45.4284,lon:-75.6918,w:"ByWard Market",ver:"Restaurantes, bares e o BeaverTails, massa frita em formato de rabo de castor.",h:"Um dos mercados mais antigos do Canadá, traçado em 1826 pelo próprio coronel By.",p:"Grátis.",t:"jantar"},
/* QUEBEC */
{id:"palais",c:"quebec",k:"e",n:"Gare du Palais",lat:46.8174,lon:-71.2137,w:"Gare du Palais",h:"Estação de 1915 com cara de castelo, no estilo dos hotéis da Canadian Pacific. Chegada do trem #24 às 16h12 do dia 7; saída do #37 às 12h32 do dia 10."},
{id:"h_qc",c:"quebec",k:"h",priv:"qc",n:"Hospedagem (Saint-Roch)",lat:46.8136,lon:-71.2205,w:"Saint-Roch, Quebec City",h:"Apartamento no Boulevard Charest Est, bairro Saint-Roch, a cerca de 1 km da Gare du Palais.",hr:"Check-in 16h, checkout 11h."},
{id:"dufferin",c:"quebec",k:"a",n:"Terrasse Dufferin",lat:46.8113,lon:-71.2045,w:"Dufferin Terrace",ver:"O calçadão sobre o penhasco e a Glissade, tobogã no gelo.",h:"Calçadão de 1879. Embaixo estão as ruínas do Château Saint-Louis, residência dos governadores, que queimou em 1834.",p:"Grátis. Glissade paga à parte (confirme se opera em março).",t:"45 min"},
{id:"frontenac",c:"quebec",k:"a",n:"Château Frontenac",lat:46.8122,lon:-71.2054,w:"Château Frontenac",ver:"O saguão e a vista do rio.",h:"Hotel da Canadian Pacific aberto em 1893. Em 1943 e 1944 recebeu as Conferências de Quebec, com Churchill e Roosevelt.",p:"Saguão livre.",t:"30 min"},
{id:"basil_qc",c:"quebec",k:"a",n:"Basílica Notre-Dame-de-Québec",lat:46.8137,lon:-71.2065,w:"Notre-Dame de Québec Basilica-Cathedral",ver:"O altar dourado e a Porta Santa.",h:"Sede da primeira diocese católica ao norte do México (1674). Destruída no cerco de 1759 e num incêndio em 1922, foi refeita nas duas vezes.",p:"Entrada livre.",t:"30 min"},
{id:"seminaire",c:"quebec",k:"a",n:"Séminaire de Québec",lat:46.8148,lon:-71.2057,w:"Séminaire de Québec",ver:"A fachada e o pátio do seminário, ao lado da basílica; o museu está fechado para obras.",h:"Fundado em 1663 pelo bispo François de Laval, deu origem à Universidade Laval.",p:"Grátis (área externa).",t:"15 min"},
{id:"tresor",c:"quebec",k:"a",n:"Rue du Trésor",lat:46.8128,lon:-71.2063,w:"Rue du Trésor",ver:"Gravuras e aquarelas da cidade vendidas pelos próprios artistas.",h:"O nome vem do tesouro real, que ficava ali no tempo da Nova França.",p:"Grátis.",t:"20 min"},
{id:"champlain",c:"quebec",k:"a",n:"Petit-Champlain e funicular",lat:46.8122,lon:-71.2031,w:"Quartier Petit Champlain",ver:"A rua de lojas ao pé do penhasco e o mural Fresque des Québécois.",h:"Uma das ruas comerciais mais antigas da América do Norte. O funicular liga a Terrasse Dufferin à cidade baixa desde 1879.",p:"Rua grátis; funicular pago por trecho.",t:"45 min"},
{id:"royale",c:"quebec",k:"a",n:"Place Royale",lat:46.8132,lon:-71.2027,w:"Place Royale, Quebec City",ver:"A igreja Notre-Dame-des-Victoires, de 1688.",h:"Foi aqui que Samuel de Champlain fundou Quebec, em 1608.",p:"Grátis.",t:"20 min"},
{id:"mcq",c:"quebec",k:"a",n:"Musée de la civilisation",lat:46.8164,lon:-71.2032,w:"Musée de la civilisation",ver:"Exposições sobre a história do Quebec e dos povos indígenas, com muita coisa interativa.",h:"Prédio de 1988, também de Moshe Safdie, na cidade baixa.",p:"Cerca de C$24 adulto; 12 a 17 anos cerca de C$8 (estimativa: a tabela de 2027 ainda não saiu).",hr:"Ter–dom 10h–17h (fecha segunda fora do verão). Guarda-volumes grátis.",t:"2 h 30"},
{id:"parlement",c:"quebec",k:"a",n:"Hôtel du Parlement",lat:46.8086,lon:-71.2142,w:"Parliament Building (Quebec)",ver:"A fachada com estátuas de figuras da história e o salão azul.",h:"Concluído em 1886 por Eugène-Étienne Taché, autor do lema do Quebec, Je me souviens.",p:"Visita guiada gratuita.",t:"1 h"},
{id:"citadelle",c:"quebec",k:"a",n:"La Citadelle",lat:46.8080,lon:-71.2069,w:"Citadelle of Quebec",ver:"A fortaleza em estrela e o museu do Royal 22e Régiment, com visita guiada.",h:"Construída pelos britânicos entre 1820 e 1831. É base ativa do exército e residência oficial do governador-geral em Quebec.",p:"Adulto cerca de C$22 (confira).",t:"1 h 30"},
{id:"plaines",c:"quebec",k:"a",n:"Plaines d'Abraham",lat:46.8035,lon:-71.2170,w:"Plains of Abraham",ver:"O parque sobre o campo de batalha.",h:"Em 13 de setembro de 1759 os britânicos de Wolfe venceram os franceses de Montcalm; os dois generais morreram. Parque desde 1908.",p:"Grátis.",hr:"Ao ar livre: só de passagem no inverno.",t:"20 min"},
{id:"ursulines",c:"quebec",k:"a",n:"Monastère des Ursulines",lat:46.8128,lon:-71.2087,w:"Ursuline Monastery, Quebec City",ver:"O museu sobre a vida das freiras na Nova França.",h:"Fundado em 1639 por Marie de l'Incarnation; tem a escola feminina mais antiga da América do Norte.",p:"Conferir no site.",t:"1 h"},
{id:"stroch",c:"quebec",k:"a",n:"Saint-Roch e rue Saint-Joseph",lat:46.8133,lon:-71.2235,w:"Église Saint-Roch (Quebec City)",ver:"A igreja Saint-Roch e as lojas e cafés da rue Saint-Joseph.",h:"Bairro operário da cidade baixa que virou zona de cafés e escritórios criativos. A igreja, terminada nos anos 1920, é a maior de Quebec.",p:"Grátis.",t:"1 h 30"},
{id:"montmorency",c:"quebec",k:"s",n:"Chute Montmorency",lat:46.8890,lon:-71.1478,w:"Montmorency Falls",ver:"A queda congelada e o cone de gelo ao pé dela, o pain de sucre.",h:"Cachoeira de 83 metros, uns 30 metros mais alta que Niagara.",p:"Acesso adulto C$10,42 + impostos (nov–mar); menores de 18 grátis. Teleférico à parte, se estiver funcionando.",t:"1 h"},
{id:"steanne",c:"quebec",k:"s",n:"Sainte-Anne-de-Beaupré",lat:47.0240,lon:-70.9282,w:"Basilica of Sainte-Anne-de-Beaupré",ver:"O teto de mosaicos dourados e os vitrais.",h:"Santuário de peregrinação desde o século XVII. A basílica atual foi erguida a partir dos anos 1920, depois de um incêndio.",p:"Entrada livre.",t:"1 h"},
{id:"orleans",c:"quebec",k:"s",n:"Île d'Orléans",lat:46.8880,lon:-71.0660,w:"Île d'Orléans",ver:"Produtores de bordo, cidra de gelo e queijarias, em lojas cobertas.",h:"Ilha agrícola no São Lourenço, um dos berços da colonização francesa, ligada ao continente por ponte desde 1935.",p:"Grátis; degustações à parte.",t:"2 h"},
{id:"onhoua",c:"quebec",k:"s",n:"Wendake: vila tradicional huron-wendat",lat:46.8700,lon:-71.3668,q:"Site traditionnel huron Onhoüa Chetek8e, 575 rue Chef Stanislas-Koska, Wendake",w:"Wendake",ver:"A casa longa (yänonchia), a vila reconstituída e a loja Le Huron, com artesanato de várias nações.",h:"Wendake é a comunidade dos Huron-Wendat, a cerca de 20 min do centro de Quebec. Onhoüa Chetek8e quer dizer \"de ontem a hoje\"; o 8 se pronuncia \"ua\".",p:"Conferir no site; só com visita guiada reservada.",hr:"Aberto todos os dias do ano (fecha só nas festas de fim de ano). Reserva até 24h antes.",t:"1 h"},
{id:"glace",c:"quebec",k:"s",n:"Hôtel de Glace",lat:46.9445,lon:-71.4615,q:"Hôtel de Glace, 2280 boulevard Valcartier",w:"Hôtel de Glace",ver:"Quartos, capela e bar esculpidos em gelo; o tema de 2027 é L'hôtel prend vie.",h:"O único hotel de gelo da América do Norte, refeito todo inverno. Dentro fica entre −4 e −5 °C.",p:"Visita a partir de C$25,99 (até cerca de C$43 conforme a data). Noite a partir de C$485.",hr:"Temporada até 21/mar/2027. A partir das 20h as suítes ficam só para hóspedes.",t:"1 h 30"},
/* MONTREAL */
{id:"centrale",c:"montreal",k:"e",n:"Gare Centrale",lat:45.4999,lon:-73.5660,w:"Central Station (Montreal)",h:"Estação de 1943 embaixo do hotel Queen Elizabeth, onde John Lennon e Yoko Ono fizeram o bed-in pela paz em 1969. Chegada do trem #37 às 15h54 do dia 10."},
{id:"h_mtl",c:"montreal",k:"h",priv:"mtl",n:"Hospedagem (Vieux-Montréal oeste)",lat:45.4996,lon:-73.5590,w:"Old Montreal",h:"Apartamento na rue Saint-Henri, perto da Square Victoria, entre o Vieux-Montréal e o centro.",hr:"Check-in 17h, checkout 11h."},
{id:"stpaul",c:"montreal",k:"a",n:"Rue Saint-Paul e Vieux-Port",lat:45.5065,lon:-73.5530,w:"Rue Saint-Paul",ver:"Calçamento de pedra, galerias e restaurantes; a Place Jacques-Cartier.",h:"A rua mais antiga de Montreal, paralela ao antigo cais.",p:"Grátis.",t:"1 h"},
{id:"nd_mtl",c:"montreal",k:"a",n:"Basílica de Notre-Dame e AURA",lat:45.5045,lon:-73.5562,w:"Notre-Dame Basilica (Montreal)",ver:"A abóbada azul com estrelas douradas e, à noite, o espetáculo de luz AURA.",h:"Projetada pelo irlandês James O'Donnell e aberta em 1829. O arquiteto, protestante, se converteu e está enterrado na cripta.",p:"AURA: C$25,75 a 40 conforme a categoria.",hr:"AURA: comprar antes; cerca de 45 min.",t:"1 h"},
{id:"pac",c:"montreal",k:"a",n:"Pointe-à-Callière",lat:45.5025,lon:-73.5544,w:"Pointe-à-Callière Museum",ver:"O subsolo com as ruínas da fundação, o antigo coletor de esgoto e o espetáculo multimídia.",h:"Aberto em 1992 no lugar exato em que Montreal foi fundada, em 1642, com o nome de Ville-Marie.",p:"Adulto (31–64) C$29–30; 18–30 C$19; 13–17 C$15; 5–12 C$10; família C$55–60.",hr:"Fecha segunda. Ter–sex 10h–17h, sáb–dom 11h–17h.",t:"2 h"},
{id:"ramezay",c:"montreal",k:"a",n:"Château Ramezay",lat:45.5083,lon:-73.5527,w:"Château Ramezay",ver:"Salões do século XVIII e a coleção de história de Montreal.",h:"Residência de 1705 do governador Claude de Ramezay. Em 1775–76 foi quartel-general dos americanos que ocuparam a cidade, e Benjamin Franklin passou por ali.",p:"Conferir no site.",t:"1 h"},
{id:"mbam",c:"montreal",k:"a",n:"Musée des Beaux-Arts (MBAM)",lat:45.4985,lon:-73.5794,w:"Montreal Museum of Fine Arts",plan:"mbam",ver:"Mestres europeus, arte do Quebec e do Canadá e os túneis entre pavilhões.",h:"O museu de arte mais antigo do Canadá, criado em 1860.",p:"Adulto cerca de C$31–32 (C$2 a menos online); até 25 anos grátis.",t:"2 h 30"},
{id:"mccord",c:"montreal",k:"a",n:"Musée McCord Stewart",lat:45.5045,lon:-73.5735,w:"McCord Museum",ver:"Roupas, fotografias e objetos do cotidiano de Montreal.",h:"Museu de história social do Canadá, criado a partir da coleção de David Ross McCord.",p:"Adulto C$20 online (+C$2 na porta); até 12 anos grátis e 13–17 grátis com adulto.",t:"1 h 30"},
{id:"reso",c:"montreal",k:"a",n:"RÉSO, a cidade subterrânea",lat:45.5015,lon:-73.5690,w:"Underground City, Montreal",ver:"Galerias que ligam metrô, shoppings e a Place Ville Marie.",h:"Mais de 30 km de túneis para atravessar o centro sem sair na rua.",p:"Grátis.",t:"livre"},
{id:"montroyal",c:"montreal",k:"a",n:"Mont Royal",lat:45.5040,lon:-73.5875,w:"Mount Royal",ver:"O mirante Kondiaronk, se o tempo deixar.",h:"O morro que deu nome à cidade. O parque é de Frederick Law Olmsted, o mesmo do Central Park, aberto em 1876.",p:"Grátis.",hr:"Ao ar livre: o oratório dá vista sem enfrentar o vento.",t:"1 h"},
{id:"mileend",c:"montreal",k:"a",n:"Mile End e Plateau",lat:45.5226,lon:-73.6029,q:"St-Viateur Bagel, Montréal",w:"Mile End, Montreal",ver:"Bagels St-Viateur (1957) e Fairmount (1919); o Schwartz's, de carne defumada, desde 1928, no boulevard Saint-Laurent.",h:"Bairros de escadas externas em caracol e casas geminadas, berço de muitos imigrantes judeus, gregos e portugueses.",p:"Grátis; refeição à parte.",t:"almoço"},
{id:"oratoire",c:"montreal",k:"a",n:"Oratoire Saint-Joseph",lat:45.4925,lon:-73.6178,w:"Saint Joseph's Oratory",ver:"A basílica, a parede de muletas e a vista da cidade de dentro.",h:"Nasceu da devoção ao irmão André, porteiro de colégio a quem se atribuíam curas, canonizado em 2010. A basílica, construída de 1924 a 1967, tem uma das maiores cúpulas do mundo.",p:"Entrada livre.",t:"1 h 30"},
{id:"biodome",c:"montreal",k:"a",n:"Biodôme",lat:45.5597,lon:-73.5497,w:"Montreal Biodome",ver:"Cinco ecossistemas das Américas, da floresta tropical ao polo, com pinguins.",h:"Era o velódromo das Olimpíadas de 1976 e virou museu vivo em 1992. Ao lado ficam o estádio e a torre inclinada.",p:"Adulto C$25,50; 5 a 17 anos C$13,50; família (2 adultos + 3 crianças) C$68.",t:"2 h"},
{id:"jardin",c:"montreal",k:"a",n:"Jardin Botanique (estufas)",lat:45.5600,lon:-73.5630,w:"Montreal Botanical Garden",ver:"As estufas quentes com plantas tropicais.",h:"Criado em 1931 pelo irmão Marie-Victorin.",p:"Mesma tabela do Biodôme (adulto C$25,50).",t:"1 h"},
{id:"cabane",c:"montreal",k:"s",n:"Cabane à sucre",lat:45.4480,lon:-74.2840,q:"Sucrerie de la Montagne, Rigaud",w:"Sugar shack",ver:"A refeição farta e a tire: xarope quente derramado na neve e enrolado num palito.",h:"Março é a época de colher a seiva do bordo; as cabanes à sucre abrem para a temporada.",p:"Refeição: conferir no site e reservar.",hr:"De carro, cerca de 1 hora de Montreal.",t:"3 h"},
{id:"yul",c:"montreal",k:"e",n:"Aeroporto Trudeau (YUL)",lat:45.4577,lon:-73.7499,w:"Montréal–Trudeau International Airport",h:"Voo DL 2625 às 18h44 do dia 14. Há pré-imigração americana no próprio aeroporto: cheguem cerca de 3 horas antes."}
];

/* m: foot ou car (rota desenhada); d: dica do dia */
const DIAS = [
{n:1,dt:"2026-03-02",lbl:"ter 2/mar",t:"Chegada e outlet, de carro",c:"toronto",m:"car",s:["yyz","sixt_yyz","outlet","h_tor"],d:"Pouso 11h08. Carro da Sixt às 12h: Terminal Link até a estação Viscount e van da Sixt. Direto ao Toronto Premium Outlets (cerca de 30 min), com as malas no porta-malas, fora da vista. Saiam por volta das 15h30 para fugir do pico; check-in no Airbnb a partir das 16h, e ele tem garagem."},
{n:2,dt:"2026-03-03",lbl:"qua 3/mar",t:"Ilha, ROM, Yorkville e CN Tower",c:"toronto",m:"foot",s:["h_tor","sixt_tor","ferry","wards","ferry","rom","gardiner","bata","yorkville","cntower","h_tor"],d:"Primeiro, devolvam o carro na Sixt da 200 Wellington St W (até as 12h), a 10 min do Airbnb. Balsa só com céu limpo; senão, fica para sexta de manhã. Do ferry ao ROM vá de metrô (Union → Museum)."},
{n:3,dt:"2026-03-04",lbl:"qui 4/mar",t:"Casa Loma, Kensington, AGO e centro",c:"toronto",m:"foot",s:["h_tor","casaloma","kensington","chinatown","ago","h_tor"],d:"Manhã na Casa Loma (metrô até Dupont ou táxi), descida a pé por Kensington e Chinatown e AGO. À tarde, centro a pé: Queen Street West, prefeitura com a pista de patinação e Eaton Centre."},
{n:4,dt:"2026-03-05",lbl:"sex 5/mar",t:"Hockey Hall of Fame, mercado e trem para Ottawa",c:"toronto",m:"foot",s:["h_tor","union","hhof","stlaw","distillery","union"],c2:"ottawa",s2:["ott_vstn","h_ott"],d:"Checkout 11h, malas na Union Station. Hockey Hall of Fame (ligado à estação pelo PATH), almoço no St. Lawrence Market e, se der tempo, Distillery District. Voltem à estação até 15h45: trem #646 às 16h38, chegada 20h52. Opção coberta: troquem o Distillery pelo Ripley's Aquarium."},
{n:5,dt:"2026-03-06",lbl:"sáb 6/mar",t:"Capital",c:"ottawa",m:"foot",s:["h_ott","parl","bytown","nd_ott","mint","gallery","laurier","byward","h_ott"],d:"Visitas guiadas do Parlamento e da Casa da Moeda: reservar."},
{n:6,dt:"2026-03-07",lbl:"dom 7/mar",t:"Trem para Quebec",c:"ottawa",m:"car",s:["h_ott","ott_vstn"],c2:"quebec",s2:["palais","h_qc","dufferin"],d:"Trem #24 às 10h13, chegada 16h12. Ao anoitecer, Terrasse Dufferin."},
{n:7,dt:"2026-03-08",lbl:"seg 8/mar",t:"Wendake, Montmorency e Île d'Orléans",c:"quebec",m:"car",s:["h_qc","onhoua","montmorency","steanne","orleans","h_qc"],d:"De carro. Manhã em Wendake: visita guiada à vila huron-wendat (reservar 24h antes). Depois, Chute Montmorency (cerca de 30 min) e almoço no Manoir. Sainte-Anne-de-Beaupré se der tempo; volta pela Île d'Orléans. Opção coberta: com neve forte, troquem a vila ao ar livre pelo Hôtel du Parlement."},
{n:8,dt:"2026-03-09",lbl:"ter 9/mar",t:"Vieux-Québec o dia todo e Hôtel de Glace",c:"quebec",m:"foot",s:["h_qc","citadelle","frontenac","tresor","basil_qc","seminaire","champlain","royale","mcq","h_qc"],x:["glace"],d:"Dia inteiro na cidade velha: Citadelle, Château Frontenac, rue du Trésor, basílica e pátio do Séminaire; almoço na cidade alta; funicular até o Petit-Champlain e a Place Royale; fim de tarde no Musée de la civilisation (exposição C'est notre histoire). À noite, Hôtel de Glace (cerca de 30 min de carro). Opção coberta: Ursulines no lugar da Citadelle."},
{n:9,dt:"2026-03-10",lbl:"qua 10/mar",t:"Saint-Roch, trem e AURA",c:"quebec",m:"foot",s:["h_qc","stroch","palais"],c2:"montreal",s2:["centrale","h_mtl","stpaul","nd_mtl","h_mtl"],d:"Trem #37 às 12h32, chegada 15h54, check-in às 17h. AURA à noite."},
{n:10,dt:"2026-03-11",lbl:"qui 11/mar",t:"Oratório e bairros",c:"montreal",m:"car",s:["h_mtl","oratoire","mileend","biodome","jardin","h_mtl"],d:"Metrô e táxi entre os pontos; as distâncias são grandes para caminhar no frio."},
{n:11,dt:"2026-03-12",lbl:"sex 12/mar",t:"Cabane à sucre",c:"montreal",m:"car",s:["h_mtl","cabane","h_mtl"],d:"De carro alugado (retirada nesta manhã). Reservar a cabane."},
{n:12,dt:"2026-03-13",lbl:"sáb 13/mar",t:"Vieux-Montréal e Sherbrooke",c:"montreal",m:"foot",s:["h_mtl","pac","ramezay","mbam","mccord","reso","h_mtl"],d:"Opção coberta: Marché Jean-Talon. Volta pelo RÉSO."},
{n:13,dt:"2026-03-14",lbl:"dom 14/mar",t:"Volta",c:"montreal",m:"car",s:["h_mtl","stpaul","h_mtl","yul"],d:"Checkout 11h. Horário de verão começou nesta madrugada. Saiam para o aeroporto até as 15h."}
];
/* corrige o ano (2027) */
DIAS.forEach(d => d.dt = d.dt.replace("2026", "2027"));

const TRANSPORTE = [
{c:"toronto",t:"Aeroporto Pearson → hospedagem",o:[
 ["UP Express (recomendado)","Do Terminal 3, pegue o Terminal Link (grátis, poucos minutos) até o Terminal 1. O UP Express sai a cada 15 min e leva 25 min até a Union Station.","Adulto C$12,35, ou C$9,25 pagando por aproximação do cartão; até 12 anos grátis. Group Pass para 4 pessoas: C$32,50 (só online)."],
 ["Da Union Station até a hospedagem","Cerca de 1,3 km pela Bremner Boulevard, 15–20 min a pé com malas, ou táxi curto.","Táxi: corrida curta pelo taxímetro."],
 ["Táxi direto do aeroporto","30 a 60 min conforme o trânsito.","Cerca de C$65–68."]]},
{c:"toronto",t:"Hospedagem → Union Station (dia 4)",o:[["A pé","15–20 min. Deixem as malas no guarda-volumes da estação ou levem direto ao embarque.","Grátis."]]},
{c:"ottawa",t:"Estação de Ottawa → hotel (dia 5, 20h52)",o:[["Táxi (recomendado à noite)","Cerca de 10 min até a Nicholas Street. Há fila de táxis na saída.","Pelo taxímetro."],["O-Train linha 1","Estação Tremblay (ao lado) até Rideau, depois 5 min a pé.","Pagamento por aproximação."]]},
{c:"ottawa",t:"Hotel → estação (dia 7, trem 10h13)",o:[["Táxi","Saiam às 9h30. Cerca de 10 min.","Pelo taxímetro."]]},
{c:"quebec",t:"Gare du Palais ↔ hospedagem",o:[["A pé","Cerca de 1 km, 12–15 min. Com gelo e malas, táxi.","Grátis."],["Táxi","Cerca de 5 min; há ponto na frente da estação.","Corrida curta pelo taxímetro."]]},
{c:"montreal",t:"Gare Centrale → hospedagem (dia 10)",o:[["Táxi","Cerca de 5 min; check-in só às 17h.","Corrida curta pelo taxímetro."],["A pé","Cerca de 1 km, 15 min, parte pelo RÉSO.","Grátis."]]},
{c:"montreal",t:"Hospedagem → aeroporto YUL (dia 14, voo 18h44)",o:[
 ["Táxi (recomendado com malas)","25–35 min. Saiam até as 15h: o voo tem pré-imigração americana.","Tarifa fixa do centro: C$49,45 entre 5h e 23h."],
 ["Ônibus 747","Liga o aeroporto ao centro 24 horas. Com malas, só se o ponto estiver perto.","C$11 em moedas no ônibus (sem notas); vale 24h no transporte."]]}
];

const TRENS = [
["sex 5/mar","VIA #646","Toronto Union 16h38 → Ottawa 20h52"],
["dom 7/mar","VIA #24","Ottawa 10h13 → Quebec (Gare du Palais) 16h12"],
["qua 10/mar","VIA #37","Quebec 12h32 → Montreal (Gare Centrale) 15h54"]
];

/* plantas próprias, simplificadas por andar (referência: guia DK; edição antiga) */
const PLANTAS = {
rom:{n:"Royal Ontario Museum",andares:[
 ["5º","Restaurante C5 (lounge)",["#d9d4cc"]],
 ["4º","Institute for Contemporary Culture e têxteis",["#f2c6c0","#bfe3d0"]],
 ["3º","Culturas do mundo: Egito, Grécia, Roma, Bizâncio, Europa",["#f6e39a"]],
 ["2º","História natural: dinossauros, Bat Cave, aves, minerais",["#cdbde8"]],
 ["1º (rua)","Entrada pelo Crystal, loja, galerias do Canadá e dos Primeiros Povos, arte asiática",["#bcdcf0","#f2c6c0"]],
 ["Nível 1 (abaixo)","Teatro e salão de exposições temporárias",["#d9d4cc"]]]},
ago:{n:"Art Gallery of Ontario",andares:[
 ["5º","Arte contemporânea (torre de Gehry)",["#c7c2f0"]],
 ["4º","Arte contemporânea",["#c7c2f0"]],
 ["2º","Arte canadense e Group of Seven, arte inuíte, Henry Moore Centre, arte africana",["#bcdcf0","#f2c6c0"]],
 ["1º (rua)","Entrada, arte europeia (Rubens), Galleria Italia",["#f6e39a"]],
 ["Concourse","Gravuras, desenhos e fotografia",["#f6d7b8"]]]},
ngc:{n:"National Gallery of Canada",andares:[
 ["Nível 2","Arte europeia e americana, arte contemporânea, gravuras e fotografia",["#f6d7b8","#cdbde8"]],
 ["Nível 1","Galerias canadenses (Tom Thomson, Group of Seven), arte inuíte, capela da Rideau Street",["#bcdcf0","#f6e39a"]],
 ["Térreo","Entrada pela rampa de vidro, Water Court, auditório",["#d9d4cc"]]]},
mbam:{n:"Musée des Beaux-Arts (pavilhão Desmarais)",andares:[
 ["Nível 4","Mestres antigos e arte europeia (El Greco, Rembrandt)",["#bcdcf0"]],
 ["Nível 3","Arte europeia do século XIX e exposições",["#f6e39a"]],
 ["Nível 2","Café",["#d9d4cc"]],
 ["Nível 1","Entrada principal e loja",["#d9d4cc"]],
 ["S2","Arte contemporânea e túnel para os outros pavilhões (culturas antigas, arte do Quebec e do Canadá)",["#cdbde8","#f2c6c0"]]]}
};

return { CIDADES, PAIS, CLIMA, P, DIAS, TRANSPORTE, TRENS, PLANTAS };
})();
