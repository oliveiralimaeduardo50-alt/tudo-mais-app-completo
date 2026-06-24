import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  Linking,
  StatusBar,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function Login({ navigation }) {
  // Estados locais para controle de credenciais, visibilidade de senha e mensagens de erro
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [ocultarSenha, setOcultarSenha] = useState(true);
  const [mensagem, setMensagem] = useState('');

  // Lógica de verificação e autenticação baseada nos dados salvos localmente
  const realizarLogin = async () => {
    // Validação de campos obrigatórios vazios
    if (!email || !senha) {
      setMensagem('Por favor, preencha todos os campos.');
      return;
    }

    try {
      // Busca a string JSON dos dados cadastrados e converte de volta para objeto
      const valor = await AsyncStorage.getItem('@usuario_dados');
      const dados = valor ? JSON.parse(valor) : null;

      // Validação das credenciais inseridas contra os dados recuperados do armazenamento local
      if (dados && email === dados.email && senha === dados.senha) {
        // Navega para a Home substituindo a rota atual para bloquear o retorno à tela de login
        navigation.replace('Home'); 
      } else {
        setMensagem('E-mail ou senha incorretos.');
      }
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível fazer login.');
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      {/* Sincronização estética da barra de status do dispositivo com a cor do cabeçalho */}
      <StatusBar barStyle="light-content" backgroundColor="#001133" />

      <ScrollView 
        showsVerticalScrollIndicator={false} 
        contentContainerStyle={styles.scrollContent}
      >
        {/* Bloco superior destinado à exibição da marca e identidade visual */}
        <View style={styles.logoContainer}>
          <Image
            source={require('../../assets/logo_branca.png')}
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.slogan}>
            Tudo o que você precisa, em um só lugar.
          </Text>
        </View>

        {/* Formulário de captura de dados e interações de login */}
        <View style={styles.formContainer}>
          <Text style={styles.titlePage}>Entrar</Text>

          {/* Renderização condicional para exibição do container de alertas de validação */}
          {mensagem !== '' && (
            <View style={styles.containerMensagem}>
              <Text style={styles.textMensagem}>{mensagem}</Text>
            </View>
          )}

          {/* Input estruturado para captura do e-mail do usuário */}
          <View style={styles.inputWrapper}>
            <MaterialCommunityIcons 
              name="email-outline" 
              size={22} 
              color="rgba(255,255,255,0.5)" 
              style={styles.inputIcon} 
            />
            <TextInput
              style={styles.input}
              placeholder="E-mail"
              value={email}
              onChangeText={(text) => { setEmail(text); setMensagem(''); }}
              placeholderTextColor="rgba(255,255,255,0.4)"
              autoCapitalize="none"
              keyboardType="email-address"
            />
          </View>

          {/* Input estruturado para a senha com botão acoplado de alternância de visibilidade */}
          <View style={styles.inputWrapper}>
            <MaterialCommunityIcons 
              name="lock-outline" 
              size={22} 
              color="rgba(255,255,255,0.5)" 
              style={styles.inputIcon} 
            />
            <TextInput
              style={styles.input}
              placeholder="Senha"
              secureTextEntry={ocultarSenha}
              value={senha}
              onChangeText={(text) => { setSenha(text); setMensagem(''); }}
              placeholderTextColor="rgba(255,255,255,0.4)"
            />
            <TouchableOpacity 
              style={styles.btnOlho} 
              activeOpacity={0.6}
              onPress={() => setOcultarSenha(!ocultarSenha)}
            >
              <MaterialCommunityIcons 
                name={ocultarSenha ? "eye-outline" : "eye-off-outline"} 
                size={22} 
                color="rgba(255,255,255,0.5)" 
              />
            </TouchableOpacity>
          </View>

          {/* Link secundário para o fluxo de recuperação de senha esquecida */}
          <TouchableOpacity
            onPress={() => navigation.navigate('RecuperarSenha')}
            style={styles.btnEsqueceuSenha}
            activeOpacity={0.7}
          >
            <Text style={styles.forgotText}>Esqueceu a senha?</Text>
          </TouchableOpacity>

          {/* Botão de disparo principal para submissão do formulário de autenticação */}
          <TouchableOpacity
            style={styles.btnAcessar}
            onPress={realizarLogin}
            activeOpacity={0.8}
          >
            <Text style={styles.btnAcessarText}>ACESSAR CATÁLOGO</Text>
          </TouchableOpacity>

          {/* Link alternativo direcionado para a tela de criação de novas contas */}
          <TouchableOpacity 
            onPress={() => navigation.navigate('Cadastro')} 
            style={styles.btnFooterNav}
            activeOpacity={0.7}
          >
            <Text style={styles.textFooter}>
              Não tem conta? <Text style={styles.textFooterDestaque}>Cadastre-se</Text>
            </Text>
          </TouchableOpacity>

          {/* Seção institucional com pontes externas para download das versões nativas */}
          <View style={styles.downloadContainer}>
            <Text style={styles.downloadTitle}>Baixe nosso aplicativo</Text>

            <View style={styles.storeButtons}>
              {/* Redirecionamento forçado para a loja Google Play via Linking */}
              <TouchableOpacity
                style={styles.storeButton}
                activeOpacity={0.7}
                onPress={() => Linking.openURL('https://play.google.com/store')}
              >
                <MaterialCommunityIcons name="google-play" size={24} color="#34A853" />
                <Text style={styles.storeText}>Google Play</Text>
              </TouchableOpacity>

              {/* Redirecionamento forçado para a App Store da Apple via Linking */}
              <TouchableOpacity
                style={styles.storeButton}
                activeOpacity={0.7}
                onPress={() => Linking.openURL('https://www.apple.com/br/app-store/')}
              >
                <MaterialCommunityIcons name="apple" size={24} color="#FFFFFF" />
                <Text style={styles.storeText}>App Store</Text>
              </TouchableOpacity>
            </View>
          </View>

        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#001133' 
  },
  scrollContent: { 
    flexGrow: 1, 
    justifyContent: 'center', 
    paddingHorizontal: 25, 
    paddingVertical: 40 
  },
  logoContainer: { 
    alignItems: 'center', 
    marginBottom: 25 
  },
  logo: { 
    width: '100%', 
    height: 130 
  },
  slogan: { 
    color: 'rgba(255,255,255,0.6)', 
    textAlign: 'center', 
    fontSize: 14, 
    marginTop: -5 
  },
  formContainer: { 
    width: '100%' 
  },
  titlePage: { 
    color: '#FFF', 
    fontSize: 24, 
    fontWeight: 'bold', 
    marginBottom: 20 
  },
  containerMensagem: { 
    backgroundColor: 'rgba(255, 102, 0, 0.15)', 
    padding: 12, 
    borderRadius: 8, 
    marginBottom: 15, 
    borderWidth: 1, 
    borderColor: '#FF6600' 
  },
  textMensagem: { 
    color: '#FF6600', 
    textAlign: 'center', 
    fontWeight: 'bold', 
    fontSize: 13 
  },
  inputWrapper: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: 'rgba(255,255,255,0.06)', 
    borderRadius: 12, 
    borderWidth: 1, 
    borderColor: 'rgba(255,255,255,0.1)', 
    marginBottom: 16,
    paddingHorizontal: 15,
    height: 56
  },
  inputIcon: { 
    marginRight: 12 
  },
  input: { 
    flex: 1, 
    color: '#FFF', 
    fontSize: 15 
  },
  btnOlho: { 
    padding: 5 
  },
  btnEsqueceuSenha: { 
    alignSelf: 'flex-end', 
    marginBottom: 20, 
    paddingVertical: 5 
  },
  forgotText: { 
    color: 'rgba(255,255,255,0.6)', 
    fontSize: 14 
  },
  btnAcessar: { 
    backgroundColor: '#FF6600', 
    height: 56, 
    borderRadius: 12, 
    alignItems: 'center', 
    justifyContent: 'center', 
    elevation: 3, 
    shadowColor: '#FF6600', 
    shadowOffset: { width: 0, height: 4 }, 
    shadowOpacity: 0.3, 
    shadowRadius: 5 
  },
  btnAcessarText: { 
    color: '#FFF', 
    fontWeight: 'bold', 
    fontSize: 16, 
    letterSpacing: 1 
  },
  btnFooterNav: { 
    marginTop: 25, 
    paddingVertical: 10 
  },
  textFooter: { 
    color: 'rgba(255,255,255,0.7)', 
    textAlign: 'center', 
    fontSize: 14 
  },
  textFooterDestaque: { 
    color: '#FF6600', 
    fontWeight: 'bold' 
  },
  downloadContainer: { 
    marginTop: 35, 
    alignItems: 'center', 
    borderTopWidth: 1, 
    borderTopColor: 'rgba(255,255,255,0.05)', 
    paddingTop: 25 
  },
  downloadTitle: { 
    color: 'rgba(255,255,255,0.5)', 
    fontSize: 14, 
    fontWeight: 'bold', 
    marginBottom: 15, 
    letterSpacing: 0.5 
  },
  storeButtons: { 
    flexDirection: 'row', 
    justifyContent: 'center', 
    width: '100%' 
  },
  storeButton: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: 'rgba(255,255,255,0.04)', 
    borderWidth: 1, 
    borderColor: 'rgba(255,255,255,0.08)', 
    height: 48, 
    paddingHorizontal: 16, 
    borderRadius: 12, 
    marginHorizontal: 6, 
    flex: 1, 
    justifyContent: 'center' 
  },
  storeText: { 
    color: '#FFF', 
    marginLeft: 8, 
    fontWeight: 'bold', 
    fontSize: 13 
  },
});