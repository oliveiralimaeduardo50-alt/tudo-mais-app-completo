import React, { useState } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, StyleSheet, 
  KeyboardAvoidingView, Platform, ScrollView, StatusBar 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function RecuperarSenha({ navigation }) {
  // Estados locais para controle do e-mail inserido, mensagens de retorno e senha recuperada
  const [email, setEmail] = useState('');
  const [senhaRecuperada, setSenhaRecuperada] = useState(null);
  const [mensagem, setMensagem] = useState('');

  // Consulta o armazenamento local para verificar a existência do e-mail e retornar a senha cadastrada
  const recuperarSenha = async () => {
    if (!email) {
      setMensagem("Por favor, digite o seu e-mail.");
      setSenhaRecuperada(null);
      return;
    }

    try {
      const valor = await AsyncStorage.getItem('@usuario_dados');
      const dados = valor ? JSON.parse(valor) : null;
      
      // Validação de correspondência entre o e-mail digitado e o registro no AsyncStorage
      if (dados && email === dados.email) {
        setSenhaRecuperada(dados.senha);
        setMensagem(''); 
      } else {
        setMensagem("E-mail não encontrado no sistema.");
        setSenhaRecuperada(null);
      }
    } catch (error) {
      setMensagem("Erro ao processar a recuperação.");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === "ios" ? "padding" : "height"} 
        style={{ flex: 1 }}
      >
        <StatusBar barStyle="light-content" backgroundColor="#000000" />
        
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          
          {/* Ação de retorno para a tela anterior do fluxo de navegação */}
          <TouchableOpacity 
            style={styles.btnVoltar} 
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons name="arrow-left" size={26} color="#FFF" />
          </TouchableOpacity>

          {/* Cabeçalho informativo da tela */}
          <View style={styles.headerContainer}>
            <Text style={styles.titlePage}>Recuperar Senha</Text>
            <Text style={styles.subtitlePage}>
              Insira o e-mail associado à sua conta para recuperar os seus dados de acesso.
            </Text>
          </View>

          {/* Área de formulário e inputs de dados */}
          <View style={styles.formContainer}>
            
            {/* Input estruturado para captura do e-mail */}
            <View style={styles.inputWrapper}>
              <MaterialCommunityIcons name="email-outline" size={22} color="rgba(255,255,255,0.5)" style={styles.inputIcon} />
              <TextInput 
                style={styles.input} 
                placeholder="E-mail cadastrado" 
                value={email} 
                onChangeText={(text) => { setEmail(text); setMensagem(''); setSenhaRecuperada(null); }} 
                placeholderTextColor="rgba(255,255,255,0.4)" 
                autoCapitalize="none"
                keyboardType="email-address"
              />
            </View>

            {/* Renderização condicional do bloco de sucesso ou alertas de validação */}
            {senhaRecuperada ? (
              <View style={styles.resultBox}>
                <MaterialCommunityIcons name="lock-open-outline" size={28} color="#00cc66" style={{ marginBottom: 8 }} />
                <Text style={styles.resultText}>Sua senha registrada é:</Text>
                <Text style={styles.resultValue}>{senhaRecuperada}</Text>
              </View>
            ) : (
              mensagem !== '' && (
                <View style={styles.containerMensagem}>
                  <Text style={styles.textMensagem}>{mensagem}</Text>
                </View>
              )
            )}

            {/* Disparador principal para validação e consulta dos dados */}
            <TouchableOpacity style={styles.btnVerificar} onPress={recuperarSenha} activeOpacity={0.8}>
              <Text style={styles.btnText}>VERIFICAR DADOS</Text>
            </TouchableOpacity>

            {/* Redirecionamento manual para a tela de autenticação de usuários */}
            <TouchableOpacity onPress={() => navigation.navigate('Login')} style={styles.btnFooter}>
              <Text style={styles.textFooter}>Voltar para o login</Text>
            </TouchableOpacity>

          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000000' },
  scrollContent: { flexGrow: 1, paddingHorizontal: 25, paddingBottom: 40, paddingTop: 10 },
  btnVoltar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    alignSelf: 'flex-start',
    marginBottom: 30,
  },
  headerContainer: { marginBottom: 25 },
  titlePage: { color: '#FFF', fontSize: 26, fontWeight: 'bold', marginBottom: 10 },
  subtitlePage: { color: 'rgba(255,255,255,0.5)', fontSize: 14, lineHeight: 22 },
  formContainer: { width: '100%' },
  inputWrapper: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: 'rgba(255,255,255,0.06)', 
    borderRadius: 12, 
    borderWidth: 1, 
    borderColor: 'rgba(255,255,255,0.1)', 
    marginBottom: 20,
    paddingHorizontal: 15,
    height: 56
  },
  inputIcon: { marginRight: 12 },
  input: { flex: 1, color: '#FFF', fontSize: 15 },
  containerMensagem: { backgroundColor: 'rgba(255, 102, 0, 0.12)', padding: 14, borderRadius: 12, marginBottom: 20, borderWidth: 1, borderColor: '#FF6600' },
  textMensagem: { color: '#FF6600', textAlign: 'center', fontWeight: 'bold', fontSize: 13 },
  resultBox: { 
    backgroundColor: 'rgba(0, 204, 102, 0.08)', 
    padding: 20, 
    borderRadius: 12, 
    marginBottom: 20, 
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0, 204, 102, 0.3)'
  },
  resultText: { color: 'rgba(255,255,255,0.7)', fontSize: 14, fontWeight: '500' },
  resultValue: { color: '#00cc66', fontSize: 26, fontWeight: 'bold', marginTop: 6, letterSpacing: 1 },
  btnVerificar: { backgroundColor: '#FF6600', height: 56, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginTop: 5, elevation: 3, shadowColor: '#FF6600', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 5 },
  btnText: { color: '#FFF', fontWeight: 'bold', fontSize: 16, letterSpacing: 1 },
  btnFooter: { marginTop: 25, paddingVertical: 10 },
  textFooter: { color: 'rgba(255,255,255,0.5)', textAlign: 'center', fontSize: 14, textDecorationLine: 'underline' },
});