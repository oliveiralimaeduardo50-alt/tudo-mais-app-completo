// Banco de dados temporário (mocados) que alimenta o catálogo de produtos do app.
// Centraliza as informações estruturadas para testes de interface, paginação e filtros.
export const produtos = [
  { 
    // Identificador único (String): Essencial para a propriedade 'keyExtractor' em FlatLists
    id: '1', 
    // Nome comercial descritivo que será exibido no card do produto
    nome: 'Sabonete líquido Premisse 5L', 
    // Categoria em caixa alta: Usada na lógica de filtragem por abas ou menus horizontais
    categoria: 'LIMPEZA', 
    // Valor flutuante: Deve ser formatado na UI usando Intl.NumberFormat ou toFixed(2)
    preco: 45.90, 
    // Tag visual de destaque: Renderizada como um badge (etiqueta) sobreposto à foto do item
    tag: 'ATACADO', 
    // URL estática da imagem hospedada em CDN: Consumida via source={{ uri: imagem }}
    imagem: 'https://www.jhcomercial.com.br/images/galeria/24062025/o_1iuha0r52btt1qek1r021s701439r.jpg' 
  },
  { 
    id: '2', 
    nome: 'Copo Descartável Totalplast 200ml(C/100)', 
    categoria: 'DESCARTÁVEIS', 
    preco: 12.50, 
    tag: 'ESTOQUE', 
    imagem: 'https://atacadosaopaulo.vtexassets.com/arquivos/ids/992069/66488.jpg?v=639131542784400000' 
  },
  { 
    id: '3', 
    nome: 'Papel Toalha Interfolha Unique Premium', 
    categoria: 'DESCARTÁVEIS', 
    preco: 28.00, 
    tag: 'MAIS VENDIDO', 
    imagem: 'https://cdn.awsli.com.br/2500x2500/1224/1224967/produto/484262720679d11b7d.jpg' 
  },
  { 
    id: '4', 
    nome: 'Desinfetante Acero Lavanda 5L', 
    categoria: 'LIMPEZA', 
    preco: 38.90, 
    tag: 'PROMOÇÃO', 
    imagem: 'https://comercialalvorada.agilecdn.com.br/20417_1.jpg' 
  },
  { 
    id: '5', 
    nome: 'Pano de Microfibra Multiuso', 
    categoria: 'UTILIDADES', 
    preco: 7.50, 
    tag: 'ESTOQUE', 
    imagem: 'https://t10917.vteximg.com.br/arquivos/ids/170953-1000-1000/PANO-MICROFIBRA-C-FURO-60X80CM-POLYLAR_IMG1.jpg?v=638890549209270000' 
  },
  { 
    id: '6', 
    nome: 'Dispenser para Papel Toalha', 
    categoria: 'UTILIDADES', 
    preco: 89.00, 
    tag: 'LANÇAMENTO', 
    imagem: 'https://cdn.iset.io/assets/48768/produtos/794/dispenser-papel-toalha-interfolha-branco-new-classic-nobre-02.jpg' 
  },
];