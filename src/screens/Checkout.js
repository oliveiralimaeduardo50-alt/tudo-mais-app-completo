import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
  ActivityIndicator,
  StatusBar,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MaterialCommunityIcons, Ionicons } from "@expo/vector-icons";
import { useCarrinho } from "../context/CarrinhoContext";

export default function Checkout({ navigation }) {
  // Consumo do estado global do carrinho para cálculo de totais e quantidade de itens
  const { valorTotal, totalItens } = useCarrinho();
  const insets = useSafeAreaInsets();
  
  // Estados locais para controle de logística, formulário e integração com API externa
  const [opcao, setOpcao] = useState("entrega"); // Controla a alternância entre 'entrega' ou 'retirada'
  const [cep, setCep] = useState("");
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);

  // Monitora a entrada do CEP, aplica máscara em tempo real e dispara a requisição automática
  const handleCepChange = async (text) => {
    const apenasNumeros = text.replace(/\D/g, "");
    
    // Aplicação da máscara visual padrão de CEP (00000-000)
    let cepFormatado = apenasNumeros;
    if (apenasNumeros.length > 5) {
      cepFormatado = `${apenasNumeros.slice(0, 5)}-${apenasNumeros.slice(5, 8)}`;
    }
    setCep(cepFormatado);

    // Dispara a consulta assíncrona assim que todos os 8 dígitos forem preenchidos
    if (apenasNumeros.length === 8) {
      setLoading(true);
      try {
        const response = await fetch(`https://viacep.com.br/ws/${apenasNumeros}/json/`);
        const data = await response.json();

        if (data.erro) {
          Alert.alert("Erro", "CEP não encontrado. Digite o endereço manualmente.");
        } else {
          // Preenche dinamicamente o campo de endereço combinando os dados retornados
          setAddress(`${data.logradouro}, ${data.bairro}, ${data.localidade} - ${data.uf}`);
        }
      } catch (error) {
        Alert.alert("Erro", "Não foi possível conectar ao serviço de busca de CEP.");
      } finally {
        setLoading(false);
      }
    }
  };

  // Definição dinâmica do valor de frete baseado na escolha do cliente
  const valorFrete = opcao === "entrega" ? 9.90 : 0.00;
  const valorTotalGeral = valorTotal + valorFrete;

  // Validação estrita dos campos obrigatórios antes de prosseguir com o fluxo
  const handleFinalizar = () => {
    if (opcao === "entrega") {
      const numerosCep = cep.replace(/\D/g, "");
      
      if (numerosCep.length < 8) {
        Alert.alert("Atenção", "Por favor, informe um CEP válido.");
        return;
      }
      if (!address.trim()) {
        Alert.alert("Atenção", "Por favor, preencha o endereço de entrega com o número/complemento.");
        return;
      }
    }

    // Avança para a etapa de faturamento e pagamento repassando os parâmetros validados
    navigation.navigate("ConfirmarEntrega", {
      tipoEntrega: opcao,
      cep: opcao === "entrega" ? cep : null,
      address: opcao === "entrega" ? address : "Retirada na Central de Distribuição",
    });
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor="#001133" />

      {/* Cabeçalho da tela com botão de retorno */}
      <View style={styles.headerArea}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
          activeOpacity={0.7}
        >
          <MaterialCommunityIcons name="chevron-left" size={28} color="#FFF" />
        </TouchableOpacity>

        <View style={styles.headerTextArea}>
          <Text style={styles.headerTitle}>Revisar Pedido</Text>
          <Text style={styles.headerSubtitle}>Confirme os dados antes de pagar</Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContainer}
      >
        {/* Seção 1: Alternador de modalidade logística (Delivery / Retirada) */}
        <Text style={styles.secaoTitulo}>Como deseja receber?</Text>
        <View style={styles.seletorContainer}>
          <TouchableOpacity
            style={[styles.seletorBotao, opcao === "entrega" && styles.seletorAtivo]}
            onPress={() => setOpcao("entrega")}
            activeOpacity={0.8}
          >
            <MaterialCommunityIcons
              name="truck-delivery"
              size={22}
              color={opcao === "entrega" ? "#FFF" : "rgba(255,255,255,0.4)"}
            />
            <Text style={[styles.seletorTexto, opcao === "entrega" && styles.seletorTextoAtivo]}>
              Delivery
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.seletorBotao, opcao === "retirada" && styles.seletorAtivo]}
            onPress={() => setOpcao("retirada")}
            activeOpacity={0.8}
          >
            <MaterialCommunityIcons
              name="storefront"
              size={22}
              color={opcao === "retirada" ? "#FFF" : "rgba(255,255,255,0.4)"}
            />
            <Text style={[styles.seletorTexto, opcao === "retirada" && styles.seletorTextoAtivo]}>
              Retirada
            </Text>
          </TouchableOpacity>
        </View>

        {/* Seção 2: Formulário adaptável conforme a modalidade selecionada */}
        <Text style={styles.secaoTitulo}>Dados de Localização</Text>
        <View style={styles.cardBranco}>
          {opcao === "entrega" ? (
            <View>
              {/* Campo de CEP equipado com feedback visual de carregamento (Spinner) */}
              <Text style={styles.inputLabel}>CEP de Entrega *</Text>
              <View style={styles.inputCepWrapper}>
                <MaterialCommunityIcons name="mailbox-outline" size={20} color="#001133" />
                <TextInput
                  style={styles.inputCep}
                  placeholder="00000-000"
                  placeholderTextColor="rgba(0,17,51,0.4)"
                  keyboardType="numeric"
                  maxLength={9}
                  value={cep}
                  onChangeText={handleCepChange}
                />
                {loading && <ActivityIndicator color="#FF6600" style={{ marginLeft: 8 }} />}
              </View>

              {/* Entrada de endereço completa e editável para ajustes finos */}
              <Text style={[styles.inputLabel, { marginTop: 14 }]}>Endereço Completo *</Text>
              <View style={styles.inputEnderecoWrapper}>
                <Ionicons name="location-outline" size={20} color="#001133" style={{ marginTop: 2 }} />
                <TextInput
                  style={styles.inputEndereco}
                  placeholder="Rua, Bairro, Cidade - UF, Nº e Complemento"
                  placeholderTextColor="rgba(0,17,51,0.4)"
                  multiline
                  value={address}
                  onChangeText={setAddress}
                />
              </View>
            </View>
          ) : (
            // Informações fixas de localização para retirada presencial do pedido
            <View style={styles.row}>
              <View style={[styles.iconContainer, { backgroundColor: "rgba(0, 17, 51, 0.1)" }]}>
                <MaterialCommunityIcons name="store-marker" size={22} color="#001133" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.labelStore}>Retirar na Central de Distribuição</Text>
                <Text style={styles.addressTextStore}>
                  Conj b - Lote 1A, Setor 11, Águas Lindas de Goiás - GO
                </Text>
              </View>
            </View>
          )}
        </View>

        {/* Seção 3: Card informativo de previsão de atendimento */}
        <View style={styles.infoCardPronto}>
          <Ionicons name="time-outline" size={20} color="#FF6600" />
          <Text style={styles.infoCardTexto}>
            {opcao === "entrega" ? "Entrega estimada: 30-45 min" : "Disponível para retirada em 15 min"}
          </Text>
        </View>

        {/* Seção 4: Painel de detalhamento financeiro do pedido */}
        <Text style={styles.secaoTitulo}>Resumo dos valores</Text>
        <View style={styles.cardFinanceiro}>
          <View style={styles.financeiroLinha}>
            <Text style={styles.financeiroLabel}>Subtotal ({totalItens} itens)</Text>
            <Text style={styles.financeiroValor}>R$ {valorTotal.toFixed(2)}</Text>
          </View>
          
          <View style={styles.financeiroLinha}>
            <Text style={styles.financeiroLabel}>Taxa de Entrega</Text>
            <Text style={[styles.financeiroValor, opcao === "retirada" && { color: "#00cc66" }]}>
              {opcao === "entrega" ? `R$ ${valorFrete.toFixed(2)}` : "Grátis"}
            </Text>
          </View>

          <View style={styles.divisorFinanceiro} />

          <View style={styles.financeiroLinha}>
            <Text style={styles.totalLabel}>Valor Total</Text>
            <Text style={styles.totalValor}>R$ {valorTotalGeral.toFixed(2)}</Text>
          </View>
        </View>

        {/* Botão de ação principal (CTA) para direcionamento ao Gateway/Confirmação */}
        <TouchableOpacity
          style={styles.confirmButton}
          activeOpacity={0.8}
          onPress={handleFinalizar}
        >
          <Text style={styles.confirmText}>PROSSEGUIR PARA O PAGAMENTO</Text>
          <MaterialCommunityIcons name="credit-card-outline" size={20} color="#FFF" />
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#001133",
  },
  headerArea: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  headerTextArea: {
    flex: 1,
  },
  headerTitle: {
    color: "#FFF",
    fontSize: 22,
    fontWeight: "bold",
    letterSpacing: 0.5,
  },
  headerSubtitle: {
    color: "rgba(255, 255, 255, 0.6)",
    fontSize: 13,
    marginTop: 2,
  },
  scrollContainer: {
    paddingHorizontal: 20,
    paddingBottom: 40,
    paddingTop: 10,
  },
  secaoTitulo: {
    color: "rgba(255, 255, 255, 0.7)",
    fontSize: 14,
    fontWeight: "bold",
    textTransform: "uppercase",
    marginBottom: 10,
    marginTop: 15,
    letterSpacing: 0.5,
  },
  seletorContainer: {
    flexDirection: "row",
    backgroundColor: "rgba(255,255,255,0.06)",
    borderRadius: 14,
    padding: 6,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  seletorBotao: {
    flex: 1,
    flexDirection: "row",
    height: 44,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  seletorAtivo: {
    backgroundColor: "#FF6600",
  },
  seletorTexto: {
    color: "rgba(255,255,255,0.5)",
    fontWeight: "bold",
    fontSize: 14,
  },
  seletorTextoAtivo: {
    color: "#FFF",
  },
  cardBranco: {
    backgroundColor: "#FFF",
    padding: 16,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 4,
  },
  inputLabel: {
    color: "#001133",
    fontSize: 12,
    fontWeight: "bold",
    marginBottom: 6,
  },
  inputCepWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F4F6F9",
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 48,
  },
  inputCep: {
    flex: 1,
    color: "#001133",
    fontSize: 15,
    fontWeight: "bold",
    marginLeft: 8,
    padding: 0,
  },
  inputEnderecoWrapper: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#F4F6F9",
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 70,
  },
  inputEndereco: {
    flex: 1,
    color: "#001133",
    fontSize: 14,
    fontWeight: "600",
    marginLeft: 8,
    padding: 0,
    textAlignVertical: "top",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconContainer: {
    padding: 10,
    borderRadius: 12,
  },
  labelStore: {
    fontSize: 12,
    color: "#718096",
    fontWeight: "500",
  },
  addressTextStore: {
    fontSize: 15,
    fontWeight: "600",
    color: "#001133",
    marginTop: 2,
  },
  infoCardPronto: {
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
    padding: 14,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 12,
  },
  infoCardTexto: {
    fontSize: 14,
    color: "#FFF",
    fontWeight: "500",
  },
  cardFinanceiro: {
    backgroundColor: "rgba(255, 255, 255, 0.04)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.08)",
    borderRadius: 16,
    padding: 16,
  },
  financeiroLinha: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 4,
  },
  financeiroLabel: {
    color: "rgba(255,255,255,0.6)",
    fontSize: 14,
  },
  financeiroValor: {
    color: "#FFF",
    fontSize: 14,
    fontWeight: "600",
  },
  divisorFinanceiro: {
    height: 1,
    backgroundColor: "rgba(255,255,255,0.1)",
    marginVertical: 10,
  },
  totalLabel: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  totalValor: {
    color: "#00cc66",
    fontSize: 20,
    fontWeight: "bold",
  },
  confirmButton: {
    marginTop: 25,
    backgroundColor: "#FF6600",
    height: 54,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
    shadowColor: "#FF6600",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  confirmText: {
    color: "#FFF",
    fontSize: 15,
    fontWeight: "bold",
    letterSpacing: 0.5,
  },
});