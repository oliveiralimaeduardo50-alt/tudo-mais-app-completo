import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Modal,
  TextInput,
  Linking,
  Image,
  StatusBar,
  Platform,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useCarrinho } from "../context/CarrinhoContext";
import { produtos } from "../data/produtos";

// Endereço físico fixo utilizado caso o cliente opte pela retirada na loja
const ENDERECO_LOJA =
  "Conj b - Lote 1A setor 11 - setor 11, Águas Lindas de Goiás - GO";

// Lista de métodos de pagamento suportados com seus respectivos ícones nativos
const metodos = [
  { id: "pix", nome: "Pix", icone: "qr-code-outline" },
  { id: "cartao", nome: "Cartão", icone: "card-outline" },
  { id: "dinheiro", nome: "Dinheiro", icone: "cash-outline" },
];

export default function ConfirmarEntrega({ navigation, route }) {
  // Resgate seguro de parâmetros de navegação com fallback para evitar quebras de fluxo
  const tipoRecebimento = 
    route?.params?.tipoRecebimento || route?.params?.tipoEntrega || "entrega";
  
  const address = 
    route?.params?.address || route?.params?.endereco || "Endereço não informado";

  // Consumo do contexto global do carrinho de compras
  const { carrinho, valorTotal, limparCarrinho } = useCarrinho();

  // Estados locais para controle de formulário e visibilidade do modal de faturamento
  const [pagamento, setPagamento] = useState("");
  const [modalVisivel, setModalVisivel] = useState(false);
  const [numCartao, setNumCartao] = useState("");
  const [cvv, setCvv] = useState("");

  // Monta o template do pedido e redireciona o cliente para o WhatsApp da empresa
  const enviarPedidoWhatsApp = (formaPagamento) => {
    // Conversão do objeto do carrinho em linhas de texto formatadas
    const itensTexto = Object.entries(carrinho)
      .map(([id, qtde]) => {
        const produto = produtos.find((p) => p.id === id);
        if (!produto) return null;
        return `${qtde}x ${produto.nome} - R$ ${(produto.preco * qtde).toFixed(2)}`;
      })
      .filter(Boolean)
      .join("\n");

    // Montagem dinâmica do bloco de informações logísticas
    const recebimentoTexto =
      tipoRecebimento === "retirada"
        ? `*Forma de recebimento:* Retirada na Loja%0A*Endereço da loja:* ${ENDERECO_LOJA}`
        : `*Forma de recebimento:* Entrega%0A*Endereço:* ${address}`;

    // Estrutura final da mensagem codificada para URL do WhatsApp
    const mensagem =
      `*NOVO PEDIDO - Tudo Mais+ Limpeza*%0A%0A` +
      `*Cliente:* Cliente%0A%0A` +
      `*Itens:*%0A${itensTexto}%0A%0A` +
      `*Total:* R$ ${valorTotal.toFixed(2)}%0A` +
      `${recebimentoTexto}%0A` +
      `*Pagamento:* ${formaPagamento}%0A%0A` +
      `*Observação:* Pedido via App`;

    Linking.openURL(`https://wa.me/556191673962?text=${mensagem}`);
  };

  // Consolida o encerramento do pedido limpando os estados e navegando para o pós-venda
  async function finalizarComSucesso(formaPagamento) {
    enviarPedidoWhatsApp(formaPagamento);
    await limparCarrinho();
    setModalVisivel(false);

    navigation.navigate("PedidoFinalizado", {
      tipoRecebimento,
      address,
    });
  }

  // Centraliza a validação lógica antes de disparar o fluxo final ou abrir modais
  function tratarBotaoConfirmar() {
    if (!pagamento) {
      Alert.alert(
        "Atenção",
        "Por favor, selecione uma forma de pagamento antes de continuar!"
      );
      return;
    }

    // Se o pagamento for em dinheiro, finaliza direto. Caso contrário, exige o modal (Pix/Cartão)
    if (pagamento === "dinheiro") {
      finalizarComSucesso(
        tipoRecebimento === "retirada"
          ? "Dinheiro na Retirada"
          : "Dinheiro na Entrega"
      );
    } else {
      setModalVisivel(true);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000000" />
      
      {/* Bloco Superior: Navegação interna e identidade visual */}
      <View style={styles.headerArea}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
          activeOpacity={0.7}
        >
          <Ionicons name="chevron-back" size={28} color="#FFF" />
        </TouchableOpacity>

        <View style={styles.headerSimulado}>
          <Image
            source={require("../../assets/logo_branca.png")}
            style={styles.logo}
            resizeMode="contain"
            defaultSource={require("../../assets/logo_branca.png")} 
          />

          <Text style={styles.subtituloSimulado}>
            Agilidade, Praticidade e Preço justo
          </Text>
        </View>
      </View>

      {/* Bloco Central: Seleção interativa do método de pagamento */}
      <View style={styles.secaoPagamento}>
        <Text style={styles.tituloSeccion}>
          Status Atual: {tipoRecebimento === "retirada" ? "🏪 Retirada" : "📦 Entrega"}
        </Text>
        <Text style={styles.tituloSeccion}>
          Status Faturamento: Escolha o Método
        </Text>

        {metodos.map((metodo) => {
          const selecionado = pagamento === metodo.id;

          return (
            <TouchableOpacity
              key={metodo.id}
              style={[styles.opcao, selecionado && styles.opcaoSelecionada]}
              onPress={() => setPagamento(metodo.id)}
              activeOpacity={0.7}
            >
              <View style={styles.opcaoEsquerda}>
                <Ionicons
                  name={metodo.icone}
                  size={22}
                  color={selecionado ? "#ff6b00" : "#ffffff"}
                />

                <Text style={[styles.textoOpcao, selecionado && styles.textoSelecionado]}>
                  {metodo.nome}
                </Text>
              </View>

              {/* Checkbox circular customizado */}
              <View style={[styles.checkCircle, selecionado && styles.checkCircleSelecionado]}>
                {selecionado && <View style={styles.checkInner} />}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Rodapé: Botão Call-To-Action principal condicional */}
      <TouchableOpacity
        style={[styles.botaoConfirmar, !pagamento && styles.botaoDesabilitado]}
        onPress={tratarBotaoConfirmar}
        activeOpacity={pagamento ? 0.8 : 1}
      >
        <Text style={styles.textoBotao}>Confirmar pagamento</Text>
      </TouchableOpacity>

      {/* Modal de Transação Dinâmica (Flui de baixo para cima) */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisivel}
        onRequestClose={() => setModalVisivel(false)}
      >
        <View style={styles.modalFundo}>
          <View style={styles.modalConteudo}>
            <TouchableOpacity
              style={styles.botaoFecharModal}
              onPress={() => setModalVisivel(false)}
            >
              <Ionicons name="close" size={24} color="#fff" />
            </TouchableOpacity>

            {/* Interface de faturamento do Pix */}
            {pagamento === "pix" ? (
              <View style={styles.blocoPagamento}>
                <Ionicons name="qr-code" size={80} color="#ff6b00" />
                <Text style={styles.modalTitulo}>Pagamento via Pix</Text>

                <Text style={styles.modalSubtitulo}>
                  Copie o código abaixo para pagar no app do seu banco:
                </Text>

                <View style={styles.boxPix}>
                  <Text style={styles.textoPix} numberOfLines={1}>
                    00020101021226830014br.gov.bcb.pix2561tudomaislimpeza...
                  </Text>
                </View>

                <TouchableOpacity
                  style={styles.botaoCopiar}
                  activeOpacity={0.7}
                  onPress={() => Alert.alert("Copiado!", "Código Pix copiado com sucesso.")}
                >
                  <Ionicons name="copy-outline" size={18} color="#fff" />
                  <Text style={styles.textoBotaoCopiar}>Copiar Código</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.botaoSucessoModal}
                  onPress={() => finalizarComSucesso("Pix")}
                >
                  <Text style={styles.textoBotao}>Já paguei / Confirmar</Text>
                </TouchableOpacity>
              </View>
            ) : (
              /* Interface de faturamento do Cartão de Crédito/Débito */
              <View style={styles.blocoPagamento}>
                <Ionicons name="card" size={70} color="#ff6b00" />
                <Text style={styles.modalTitulo}>Pagamento com Cartão</Text>

                <TextInput
                  style={styles.inputCartao}
                  placeholder="Número do Cartão"
                  placeholderTextColor="#666"
                  keyboardType="numeric"
                  value={numCartao}
                  onChangeText={setNumCartao}
                />

                <TextInput
                  style={styles.inputCartao}
                  placeholder="CVV"
                  placeholderTextColor="#666"
                  keyboardType="numeric"
                  secureTextEntry
                  maxLength={3}
                  value={cvv}
                  onChangeText={setCvv}
                />

                <TouchableOpacity
                  style={styles.botaoSucessoModal}
                  onPress={() => finalizarComSucesso("Cartão")}
                >
                  <Text style={styles.textoBotao}>Pagar e Finalizar</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000000",
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 10 : 20,
    justifyContent: "space-between",
  },
  headerArea: {
    position: "relative",
    width: "100%",
    justifyContent: "center",
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    justifyContent: "center",
    alignItems: "center",
    position: "absolute",
    left: 0,
    top: 20, 
    zIndex: 10,
  },
  headerSimulado: {
    alignItems: "center",
    marginTop: 15,
  },
  logo: {
    width: '200%',
    height: 180,
    marginBottom: 5
  },
  subtituloSimulado: {
    color: "#aaa",
    fontSize: 12,
    marginTop: -8,
  },
  secaoPagamento: {
    backgroundColor: "#111111",
    padding: 20,
    borderRadius: 18,
    marginTop: -10,
  },
  tituloSeccion: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "bold",
    marginBottom: 12,
  },
  opcao: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#1e1e1e",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "transparent",
  },
  opcaoSelecionada: {
    borderColor: "#ff6b00",
  },
  opcaoEsquerda: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flexShrink: 1,
  },
  textoOpcao: {
    color: "#ffffff",
    fontSize: 16,
    flexShrink: 1,
  },
  textoSelecionado: {
    color: "#ff6b00",
    fontWeight: "bold",
  },
  checkCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 10,
  },
  checkCircleSelecionado: {
    borderColor: "#ff6b00",
  },
  checkInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#ff6b00",
  },
  botaoConfirmar: {
    backgroundColor: "#ff6b00",
    padding: 18,
    borderRadius: 18,
    alignItems: "center",
    marginBottom: Platform.OS === 'ios' ? 10 : 25,
  },
  botaoDesabilitado: {
    backgroundColor: "#555555",
  },
  textoBotao: {
    color: "#ffffff",
    fontSize: 18,
    fontWeight: "bold",
  },
  modalFundo: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.8)",
    justifyContent: "flex-end",
  },
  modalConteudo: {
    backgroundColor: "#161616",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
    minHeight: 400,
  },
  botaoFecharModal: {
    alignSelf: "flex-end",
    padding: 5,
  },
  blocoPagamento: {
    alignItems: "center",
    width: "100%",
    marginTop: 10,
    gap: 15,
  },
  modalTitulo: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "bold",
  },
  modalSubtitulo: {
    color: "#aaa",
    textAlign: "center",
    fontSize: 14,
    paddingHorizontal: 10,
  },
  boxPix: {
    backgroundColor: "#222",
    padding: 12,
    borderRadius: 8,
    width: "100%",
    borderWidth: 1,
    borderColor: "#333",
  },
  textoPix: {
    color: "#00cc66",
    fontSize: 12,
  },
  botaoCopiar: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    backgroundColor: "#333",
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 20,
  },
  textoBotaoCopiar: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  botaoSucessoModal: {
    backgroundColor: "#00cc66",
    padding: 16,
    borderRadius: 18,
    width: "100%",
    alignItems: "center",
    marginTop: 15,
  },
  inputCartao: {
    backgroundColor: "#222",
    color: "#fff",
    width: "100%",
    padding: 15,
    borderRadius: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#333",
  },
});