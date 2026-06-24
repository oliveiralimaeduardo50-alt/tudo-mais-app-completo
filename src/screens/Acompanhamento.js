import React, { useState, useEffect, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  StatusBar,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

// Importa o gancho do contexto para manipulação do estado global do carrinho
import { useCarrinho } from "../context/CarrinhoContext";

// Endereço fixo da loja física para a opção de retirada
const ENDERECO_LOJA = "Conj b - Lote 1A, Setor 11, Águas Lindas de Goiás - GO";

export default function Acompanhamento({ navigation, route }) {
  // Captura as margens de segurança do dispositivo (notch, barra de navegação)
  const insets = useSafeAreaInsets();

  // Puxa a função responsável por zerar o carrinho e sua persistência local
  const { limparCarrinho } = useCarrinho();

  // Recupera os parâmetros de navegação aceitando variações de nomenclatura
  const tipoRecebimento = 
    route?.params?.tipoRecebimento || route?.params?.tipoEntrega || "entrega";
  
  const address = 
    route?.params?.address || route?.params?.endereco || "Endereço não informado";

  // Estado que gerencia em qual etapa da linha do tempo o pedido se encontra
  const [passoAtual, setPassoAtual] = useState(0);

  // Efeito colateral que zera o carrinho local assim que a confirmação do pedido é carregada na tela
  useEffect(() => {
    limparCarrinho();
  }, []);

  // Define e memoriza a estrutura de passos dependendo da escolha de entrega ou retirada
  const passos = useMemo(() => {
    return tipoRecebimento === "retirada"
      ? [
          {
            titulo: "Pedido Recebido",
            sub: "A loja TudoMais+ já recebeu o seu pedido.",
            icone: "receipt-outline",
          },
          {
            titulo: "Separando Produtos",
            sub: "Estamos separando e conferindo seus itens.",
            icone: "cube-outline",
          },
          {
            titulo: "Pronto para Retirada",
            sub: "Seu pedido já está separado e aguardando você na loja.",
            icone: "storefront-outline",
          },
          {
            titulo: "Retirado pelo Cliente",
            sub: "Pedido retirado com sucesso. Obrigado!",
            icone: "bag-check-outline",
          },
        ]
      : [
          {
            titulo: "Pedido Recebido",
            sub: "A loja TudoMais+ já recebeu o seu pedido.",
            icone: "receipt-outline",
          },
          {
            titulo: "Separando Produtos",
            sub: "Estamos separando e conferindo seus itens.",
            icone: "cube-outline",
          },
          {
            titulo: "Motorista saiu para entrega",
            sub: "Seu pedido já saiu da loja e está a caminho.",
            icone: "car-outline",
          },
          {
            titulo: "Pedido Entregue",
            sub: "Produtos entregues com sucesso. Obrigado!",
            icone: "home-outline",
          },
        ];
  }, [tipoRecebimento]);

  // Efeito colateral que simula o avanço automático dos passos a cada 15 segundos
  useEffect(() => {
    if (passoAtual < passos.length - 1) {
      const timer = setTimeout(() => {
        setPassoAtual((prev) => prev + 1);
      }, 15000);

      // Limpa o temporizador caso o componente seja desmontado antes do tempo
      return () => clearTimeout(timer);
    }
  }, [passoAtual, passos]);

  return (
    <View style={[
      styles.container, 
      { 
        paddingTop: insets.top + 10, 
        paddingBottom: Math.max(insets.bottom, 20) 
      }
    ]}>
      <StatusBar barStyle="light-content" backgroundColor="#001133" />

      {/* BLOCO SUPERIOR: Cabeçalho dinâmico e dados do local de entrega/retirada */}
      <View style={styles.header}>
        <Text style={styles.tituloTela}>
          {tipoRecebimento === "retirada" ? "Status da Retirada 🏪" : "Status da Entrega 📦"}
        </Text>

        <View style={styles.infoPedido}>
          <Text style={styles.infoTitulo}>
            {tipoRecebimento === "retirada" ? "Local de retirada" : "Endereço de entrega"}
          </Text>
          <Text style={styles.infoTexto}>
            {tipoRecebimento === "retirada" ? ENDERECO_LOJA : address}
          </Text>
        </View>

        {/* Exibe o indicador de progresso enquanto o pedido não chega ao último estágio */}
        {passoAtual < passos.length - 1 && (
          <ActivityIndicator color="#FF6600" style={{ marginTop: 15 }} />
        )}
      </View>

      {/* BLOCO CENTRAL: Renderização da esteira de passos (Linha do Tempo) */}
      <View style={styles.timeline}>
        {passos.map((passo, index) => {
          // Constantes booleanas para gerenciar os estados visuais de cada etapa
          const ativo = index <= passoAtual; 
          const destaque = index === passoAtual; 
          const concluido = index < passoAtual;

          return (
            <View key={index} style={styles.passoContainer}>
              
              {/* Coluna da Esquerda: Círculo indicador e linha conectora */}
              <View style={styles.colunaEsquerda}>
                <View style={[
                  styles.circulo,
                  ativo ? styles.circuloAtivo : styles.circuloInativo,
                ]}>
                  <Ionicons
                    name={passo.icone}
                    size={18}
                    color={destaque ? "#001133" : concluido ? "#FFF" : "rgba(255,255,255,0.3)"}
                  />
                </View>

                {/* Renderiza a linha conectora abaixo do círculo, exceto no último item */}
                {index < passos.length - 1 && (
                  <View style={[
                    styles.linha,
                    index < passoAtual ? styles.linhaAtiva : styles.linhaInativa,
                  ]} />
                )}
              </View>

              {/* Coluna da Direita: Textos informativos com cor condicional */}
              <View style={styles.colunaDireita}>
                <Text style={[
                  styles.tituloPasso,
                  destaque ? styles.textoDestaque : ativo ? styles.textoAtivo : styles.textoInativo,
                ]}>
                  {passo.titulo}
                </Text>

                <Text style={[
                  styles.subPasso,
                  ativo ? styles.subAtivo : styles.textoInativo,
                ]}>
                  {passo.sub}
                </Text>
              </View>
            </View>
          );
        })}
      </View>

      {/* BLOCO INFERIOR: Botão secundário para retornar à Home */}
      <TouchableOpacity
        style={styles.botaoVoltar}
        onPress={() => navigation.navigate("Home")}
        activeOpacity={0.8}
      >
        <Text style={styles.textoBotao}>Voltar para o Início</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#001133",
    paddingHorizontal: 25,
    justifyContent: "space-between",
  },
  header: {
    alignItems: "center",
    marginTop: 10,
  },
  tituloTela: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
  },
  infoPedido: {
    backgroundColor: "rgba(255, 255, 255, 0.06)",
    padding: 16,
    borderRadius: 16,
    marginTop: 16,
    width: "100%",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
  },
  infoTitulo: {
    color: "#FF6600",
    fontWeight: "bold",
    marginBottom: 6,
    fontSize: 13,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  infoTexto: {
    color: "rgba(255, 255, 255, 0.9)",
    lineHeight: 22,
    fontSize: 14,
  },
  timeline: {
    marginTop: 24,
    flex: 1,
    paddingHorizontal: 5,
  },
  passoContainer: {
    flexDirection: "row",
    marginBottom: 20,
  },
  colunaEsquerda: {
    alignItems: "center",
    marginRight: 16,
  },
  circulo: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
  },
  circuloAtivo: {
    backgroundColor: "#00cc66",
    borderColor: "#00cc66",
  },
  circuloInativo: {
    backgroundColor: "#001133",
    borderColor: "rgba(255, 255, 255, 0.2)",
  },
  linha: {
    width: 2,
    height: 35,
    marginVertical: 4,
  },
  linhaAtiva: {
    backgroundColor: "#00cc66",
  },
  linhaInativa: {
    backgroundColor: "rgba(255, 255, 255, 0.15)",
  },
  colunaDireita: {
    flex: 1,
    paddingTop: 4,
  },
  tituloPasso: {
    fontSize: 16,
    fontWeight: "bold",
  },
  textoDestaque: {
    color: "#FF6600",
  },
  textoAtivo: {
    color: "#00cc66",
  },
  textoInativo: {
    color: "rgba(255, 255, 255, 0.3)",
  },
  subPasso: {
    fontSize: 13,
    marginTop: 3,
    lineHeight: 18,
  },
  subAtivo: {
    color: "rgba(255, 255, 255, 0.7)",
  },
  botaoVoltar: {
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    padding: 16,
    borderRadius: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.15)",
  },
  textoBotao: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
    letterSpacing: 0.5,
  },
});