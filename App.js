import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { CarrinhoProvider } from "./src/context/CarrinhoContext";

// Importação dos componentes de tela para configuração das rotas do aplicativo
import Login from './src/screens/Login';
import Cadastro from './src/screens/Cadastro';
import RecuperarSenha from './src/screens/RecuperarSenha';
import Home from './src/screens/Home';
import Carrinho from './src/screens/Carrinho'; 
import Checkout from './src/screens/Checkout'; 
import ConfirmarEntrega from './src/screens/ConfirmarEntrega';
import PedidoFinalizado from './src/screens/PedidoFinalizado';
import Acompanhamento from './src/screens/Acompanhamento';

// Inicialização do roteador baseado em pilha nativa (Stack)
const Stack = createNativeStackNavigator();

export default function App() {
  return (
    // Provedor global para compartilhamento do estado do carrinho de compras e contexto de produtos
    <CarrinhoProvider>
      {/* Container responsável por gerenciar o histórico e o estado global da navegação */}
      <NavigationContainer>
        {/* Definição do navegador Stack com a tela inicial configurada para autenticação */}
        <Stack.Navigator initialRouteName="Login">
          
          {/* Definição das telas do fluxo de identificação e segurança */}
          <Stack.Screen name="Login" component={Login} options={{ headerShown: false }} />
          <Stack.Screen name="Cadastro" component={Cadastro} options={{ headerShown: false }} />
          <Stack.Screen name="RecuperarSenha" component={RecuperarSenha} options={{ headerShown: false }} />
          
          {/* Definição das telas principais de consumo do catálogo de produtos */}
          <Stack.Screen name="Home" component={Home} options={{ headerShown: false }} />
          <Stack.Screen name="Carrinho" component={Carrinho} options={{ headerShown: false }} />
          
          {/* Definição das telas do fluxo de inserção de dados logísticos e pagamento */}
          <Stack.Screen name="Checkout" component={Checkout} options={{ headerShown: false }} />
          <Stack.Screen name="ConfirmarEntrega" component={ConfirmarEntrega} options={{ headerShown: false }} />
          
          {/* Definição das telas de pós-venda, feedback e rastreamento de entregas */}
          <Stack.Screen name="PedidoFinalizado" component={PedidoFinalizado} options={{ headerShown: false }} />
          <Stack.Screen name="Acompanhamento" component={Acompanhamento} options={{ headerShown: false }} />
          
        </Stack.Navigator>
      </NavigationContainer>
    </CarrinhoProvider>
  );
}