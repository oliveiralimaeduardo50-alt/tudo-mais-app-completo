import React from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCarrinho } from '../context/CarrinhoContext';

export default function Carrinho({ navigation }) {
  const {
    carrinho,
    produtos,
    alterarQuantidade,
    limparCarrinho,
    valorTotal,
    totalItens,
  } = useCarrinho();

  const insets = useSafeAreaInsets();

  // Converte a estrutura de dados do contexto para exibição na lista
  const itensCarrinho = Object.entries(carrinho)
    .map(([id, qtde]) => {
      const produto = produtos.find((p) => p.id === id);
      return produto ? { ...produto, quantidade: qtde } : null;
    })
    .filter(Boolean);

  const finalizarCompra = () => {
    navigation.navigate('Checkout'); 
  };

  // UI Alternativa: Carrinho Vazio
  if (itensCarrinho.length === 0) {
    return (
      <View style={[styles.vazioContainer, { paddingTop: insets.top }]}>
        <MaterialCommunityIcons name="cart-off" size={90} color="#FF6600" />
        <Text style={styles.vazioTitulo}>Seu carrinho está vazio</Text>
        <Text style={styles.vazioSub}>
          Adicione produtos de limpeza para continuar seu pedido.
        </Text>

        <TouchableOpacity
          style={styles.btnContinuar}
          onPress={() => navigation.navigate('Home')}
          activeOpacity={0.8}
        >
          <Text style={styles.btnContinuarTexto}>VER PRODUTOS</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      
      {/* CABEÇALHO DA TELA */}
      <View style={styles.headerArea}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
          activeOpacity={0.7}
        >
          <MaterialCommunityIcons name="chevron-left" size={28} color="#FFF" />
        </TouchableOpacity>

        <View style={styles.headerTextArea}>
          <Text style={styles.headerTitle}>Meu Carrinho</Text>
          <Text style={styles.headerSubtitle}>
            {totalItens} {totalItens === 1 ? 'item' : 'itens'} adicionados
          </Text>
        </View>
      </View>

      {/* LISTAGEM DOS ITENS */}
      <FlatList
        data={itensCarrinho}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.lista}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <View style={styles.cartItem}>
            <Image
              source={{ uri: item.imagem }}
              style={styles.itemImage}
              resizeMode="cover"
            />

            <View style={styles.itemInfo}>
              <Text style={styles.itemNome} numberOfLines={2}>
                {item.nome}
              </Text>
              <Text style={styles.itemCategoria}>{item.categoria}</Text>
              <Text style={styles.itemPreco}>R$ {item.preco.toFixed(2)}</Text>

              {/* CONTROLE DE QUANTIDADE */}
              <View style={styles.quantidadeArea}>
                <View style={styles.seletorQtd}>
                  <TouchableOpacity
                    onPress={() => alterarQuantidade(item.id, -1)}
                    style={styles.qtdBtn}
                  >
                    <MaterialCommunityIcons name="minus" size={16} color="#FFF" />
                  </TouchableOpacity>

                  <Text style={styles.qtdTexto}>{item.quantidade}</Text>

                  <TouchableOpacity
                    onPress={() => alterarQuantidade(item.id, 1)}
                    style={styles.qtdBtn}
                  >
                    <MaterialCommunityIcons name="plus" size={16} color="#FFF" />
                  </TouchableOpacity>
                </View>

                {/* BOTÃO EXCLUIR */}
                <TouchableOpacity
                  style={styles.deleteBtn}
                  activeOpacity={0.6}
                  onPress={() =>
                    Alert.alert(
                      'Remover item',
                      `Deseja remover ${item.nome}?`,
                      [
                        { text: 'Cancelar', style: 'cancel' },
                        {
                          text: 'Remover',
                          onPress: () => alterarQuantidade(item.id, -999),
                          style: 'destructive'
                        },
                      ]
                    )
                  }
                >
                  <MaterialCommunityIcons
                    name="trash-can-outline"
                    size={20}
                    color="#E53935"
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* PREÇO PARCIAL */}
            <View style={styles.subtotalBox}>
              <Text style={styles.subtotalLabel}>Subtotal</Text>
              <Text style={styles.subtotal}>
                R$ {(item.preco * item.quantidade).toFixed(2)}
              </Text>
            </View>
          </View>
        )}
      />

      {/* RODAPÉ E VALOR TOTAL */}
      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) + 8 }]}>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Valor Total</Text>
          <Text style={styles.totalValor}>R$ {valorTotal.toFixed(2)}</Text>
        </View>

        <View style={styles.botoesRow}>
          <TouchableOpacity
            style={styles.btnLimpar}
            activeOpacity={0.7}
            onPress={() => {
              Alert.alert('Limpar carrinho', 'Deseja remover todos os itens?', [
                { text: 'Cancelar', style: 'cancel' },
                { text: 'Sim, limpar', onPress: limparCarrinho, style: 'destructive' },
              ]);
            }}
          >
            <Text style={styles.btnLimparTexto}>LIMPAR</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.btnFinalizar} onPress={finalizarCompra} activeOpacity={0.8}>
            <Text style={styles.btnFinalizarTexto}>FECHAR PEDIDO</Text>
            <MaterialCommunityIcons name="chevron-right" size={20} color="#FFF" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#001133',
  },
  headerArea: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#001133',
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  headerTextArea: {
    flex: 1,
  },
  headerTitle: {
    color: '#FFF',
    fontSize: 24,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  headerSubtitle: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 13,
    marginTop: 2,
  },
  lista: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 24,
  },
  cartItem: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  itemImage: {
    width: 80,
    height: 80,
    borderRadius: 12,
    marginRight: 12,
    backgroundColor: '#f5f5f5',
  },
  itemInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  itemNome: {
    fontSize: 14,
    fontWeight: '700',
    color: '#001133',
    lineHeight: 18,
  },
  itemCategoria: {
    fontSize: 11,
    color: '#777',
    marginTop: 2,
    textTransform: 'uppercase',
    fontWeight: '600',
  },
  itemPreco: {
    fontSize: 15,
    color: '#001133',
    marginTop: 4,
    fontWeight: 'bold',
  },
  quantidadeArea: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  seletorQtd: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#001133',
    borderRadius: 20,
    padding: 2,
  },
  qtdBtn: {
    width: 26,
    height: 26,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
  },
  qtdTexto: {
    marginHorizontal: 10,
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFF',
  },
  deleteBtn: {
    marginLeft: 16,
    padding: 4,
  },
  subtotalBox: {
    alignItems: 'flex-end',
    justifyContent: 'center',
    marginLeft: 8,
    minWidth: 75,
  },
  subtotalLabel: {
    fontSize: 10,
    color: '#999',
    textTransform: 'uppercase',
  },
  subtotal: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FF6600',
    marginTop: 2,
  },
  footer: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 15,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#777',
  },
  totalValor: {
    fontSize: 24,
    fontWeight: '900',
    color: '#001133',
  },
  botoesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  btnLimpar: {
    flex: 0.35,
    height: 48,
    backgroundColor: '#F5F5F5',
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  btnLimparTexto: {
    color: '#777',
    fontWeight: 'bold',
    fontSize: 13,
    letterSpacing: 0.5,
  },
  btnFinalizar: {
    flex: 0.62,
    backgroundColor: '#FF6600',
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    shadowColor: '#FF6600',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },
  btnFinalizarTexto: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 15,
    letterSpacing: 0.5,
    marginRight: 4,
  },
  vazioContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#001133',
    padding: 32,
  },
  vazioTitulo: {
    fontSize: 22,
    color: '#FFF',
    marginTop: 24,
    fontWeight: 'bold',
  },
  vazioSub: {
    color: 'rgba(255,255,255,0.6)',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 32,
    fontSize: 14,
    lineHeight: 20,
  },
  btnContinuar: {
    backgroundColor: '#FF6600',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 14,
  },
  btnContinuarTexto: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 14,
    letterSpacing: 0.5,
  },
});