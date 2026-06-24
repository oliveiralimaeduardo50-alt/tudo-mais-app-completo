import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
} from "react-native";

import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

export default function PedidoFinalizado({ navigation, route }) {
  // Captura as margens de segurança físicas (Safe Area) do dispositivo atual
  const insets = useSafeAreaInsets();

  // Tratamento e fallback para as variáveis de tipo de recebimento e endereço
  const tipoRecebimento =
    route?.params?.tipoRecebimento || route?.params?.tipoEntrega || "entrega";

  const address = tipoRecebimento === "retirada"
    ? "Conj b - Lote 1A, Setor 11, Águas Lindas de Goiás - GO"
    : (route?.params?.address || route?.params?.endereco || "Endereço não informado");

  return (
    // Aplicação dinâmica dos espaçamentos superiores e inferiores baseados na Safe Area
    <View style={[
      styles.container, 
      { 
        paddingTop: insets.top + 10, 
        paddingBottom: Math.max(insets.bottom, 20) 
      }
    ]}>
      <StatusBar barStyle="light-content" backgroundColor="#001133" />

      {/* Conteúdo central de confirmação do pedido */}
      <View style={styles.content}>
        <Ionicons
          name="checkmark-circle"
          size={100}
          color="#00cc66"
        />

        <Text style={styles.titulo}>
          Pedido Finalizado! 🎉
        </Text>

        {/* Mensagem condicional de tempo ou separação conforme o tipo de recebimento */}
        <Text style={styles.subtitulo}>
          {tipoRecebimento === "retirada"
            ? "Seu pedido será separado e ficará disponível para retirada."
            : "Tempo estimado de entrega: 30 - 45 min"}
        </Text>

        <Text style={styles.agradecimento}>
          {tipoRecebimento === "retirada"
            ? "Acompanhe o status e aguarde a confirmação de pronto para retirada."
            : "Obrigado por comprar na TudoMais+ ❤️\nSeu pedido já está sendo preparado!"}
        </Text>
      </View>

      {/* Botão de navegação para a tela de acompanhamento logístico */}
      <TouchableOpacity
        style={styles.botao}
        activeOpacity={0.8}
        onPress={() =>
          navigation.navigate("Acompanhamento", {
            tipoRecebimento,
            address,
          })
        }
      >
        <Text style={styles.textoBotao}>
          Acompanhar Pedido 🚚
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#001133",
    paddingHorizontal: 20,
    justifyContent: "space-between",
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 15,
  },
  titulo: {
    color: "#fff",
    fontSize: 26,
    fontWeight: "bold",
    textAlign: "center",
  },
  subtitulo: {
    color: "#00cc66",
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
    paddingHorizontal: 20,
  },
  agradecimento: {
    color: "rgba(255, 255, 255, 0.8)",
    textAlign: "center",
    fontSize: 14,
    lineHeight: 22,
    marginTop: 10,
  },
  botao: {
    backgroundColor: "#FF6600",
    padding: 18,
    borderRadius: 18,
    alignItems: "center",
    shadowColor: "#FF6600",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 3,
  },
  textoBotao: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    letterSpacing: 0.5,
  },
});