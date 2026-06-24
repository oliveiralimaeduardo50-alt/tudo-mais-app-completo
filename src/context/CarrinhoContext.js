import React, { createContext, useState, useEffect, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Inicializa o contexto global para compartilhamento de dados do carrinho
const CarrinhoContext = createContext();

// Hook personalizado para simplificar o consumo do contexto pelas telas do app
export const useCarrinho = () => useContext(CarrinhoContext);

export const CarrinhoProvider = ({ children }) => {
  // O carrinho utiliza uma estrutura de dicionário { [id_produto]: quantidade } para buscas O(1)
  const [carrinho, setCarrinho] = useState({});
  const [totalItens, setTotalItens] = useState(0);
  const [valorTotal, setValorTotal] = useState(0);
  const [produtos, setProdutos] = useState([]);

  // Carrega dinamicamente a lista de produtos do arquivo local assim que o provider inicia
  useEffect(() => {
    import('../data/produtos').then(module => {
      setProdutos(module.produtos);
    });
  }, []);

  // Recupera os dados persistidos no armazenamento local do dispositivo ao inicializar o app
  useEffect(() => {
    const carregarCarrinho = async () => {
      try {
        const salvo = await AsyncStorage.getItem('@carrinho_dados');
        if (salvo) {
          setCarrinho(JSON.parse(salvo));
        }
      } catch (error) {
        console.log('Erro ao carregar carrinho:', error);
      }
    };
    carregarCarrinho();
  }, []);

  // Recalcula o total de itens e o valor financeiro total sempre que o carrinho ou a lista de produtos mudarem
  useEffect(() => {
    // Soma a quantidade total de todos os itens contidos no carrinho
    const itens = Object.values(carrinho).reduce((a, b) => a + b, 0);
    setTotalItens(itens);

    let total = 0;
    // Realiza o cruzamento do ID do carrinho com a lista de produtos para somar os subtotais
    if (produtos.length > 0) {
      total = Object.entries(carrinho).reduce((acc, [id, qtde]) => {
        const produto = produtos.find(p => p.id === id);
        return acc + (produto ? produto.preco * qtde : 0);
      }, 0);
    }
    setValorTotal(total);
  }, [carrinho, produtos]);

  // Função interna isolada para persistir o estado atualizado no AsyncStorage
  const salvarCarrinho = async (novoCarrinho) => {
    try {
      await AsyncStorage.setItem('@carrinho_dados', JSON.stringify(novoCarrinho));
      setCarrinho(novoCarrinho);
    } catch (error) {
      console.log('Erro ao salvar carrinho:', error);
    }
  };

  // Altera a quantidade de um item baseado em um delta positivo (+1) ou negativo (-1)
  const alterarQuantidade = (id, delta) => {
    const novaQtde = (carrinho[id] || 0) + delta;
    const novoCarrinho = { ...carrinho };

    // Se a quantidade resultante for zero ou menor, remove o item completamente do carrinho
    if (novaQtde <= 0) {
      delete novoCarrinho[id];
    } else {
      novoCarrinho[id] = novaQtde;
    }

    // Persiste e atualiza o estado com a nova estrutura montada
    salvarCarrinho(novoCarrinho);
  };

  // Remove todos os itens do carrinho e limpa o armazenamento persistido
  const limparCarrinho = () => {
    salvarCarrinho({});
  };

  return (
    <CarrinhoContext.Provider value={{
      carrinho,
      totalItens,
      valorTotal,
      produtos,
      alterarQuantidade,
      limparCarrinho,
    }}>
      {children}
    </CarrinhoContext.Provider>
  );
};