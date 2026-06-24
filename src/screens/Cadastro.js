import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  KeyboardAvoidingView, 
  Platform, 
  ScrollView, 
  Alert, 
  Image, 
  StatusBar 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function Cadastro({ navigation }) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [ocultarSenha, setOcultarSenha] = useState(true);
  const [mensagem, setMensagem] = useState('');

  // Valida as entradas e salva os dados no armazenamento local
  const salvarCadastro = async () => {
    if (!email.trim() || !senha.trim()) {
      setMensagem("Preencha todos os campos!");
      return;
    }
    
    try {
      const usuario = { email: email.trim(), senha };
      
      // Armazenamento local simulando persistência de dados
      await AsyncStorage.setItem('@usuario_dados', JSON.stringify(usuario));
      await AsyncStorage.setItem('@usuario_email', email.trim());
      
      setMensagem("Cadastro realizado com sucesso!");
      
      // Delay estratégico para feedback visual do usuário antes do redirecionamento
      setTimeout(() => navigation.navigate('Login'), 1500);
    } catch (error) {
      Alert.alert("Erro", "Não foi possível realizar o cadastro no momento.");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === "ios" ? "padding" : "height"} 
        style={{ flex: 1 }}
      >
        <StatusBar barStyle="light-content" backgroundColor="#001133" />
        
        <ScrollView 
          showsVerticalScrollIndicator={false} 
          contentContainerStyle={styles.scrollContent}
        >
          {/* Botão de retorno superior */}
          <TouchableOpacity 
            style={styles.btnVoltar} 
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons name="arrow-left" size={24} color="#FFF" />
          </TouchableOpacity>

          {/* Branding da Empresa */}
          <View style={styles.logoContainer}>
            <Image 
              source={require('../../assets/logo_branca.png')} 
              style={styles.logo} 
              resizeMode="contain" 
            />
            <Text style={styles.subtitle}>Soluções completas em limpeza</Text>
          </View>

          {/* Formulário de Input */}
          <View style={styles.formContainer}>
            <Text style={styles.titlePage}>Criar Conta</Text>
            
            {/* Feedback visual de validação */}
            {mensagem !== '' && (
              <View style={styles.containerMensagem}>
                <Text style={styles.textMensagem}>{mensagem}</Text>
              </View>
            )}

            {/* Input: E-mail */}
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

            {/* Input: Senha */}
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
                autoCapitalize="none"
              />
              <TouchableOpacity 
                style={styles.btnOlho} 
                onPress={() => setOcultarSenha(!ocultarSenha)}
              >
                <MaterialCommunityIcons 
                  name={ocultarSenha ? "eye-outline" : "eye-off-outline"} 
                  size={22} 
                  color="rgba(255,255,255,0.5)" 
                />
              </TouchableOpacity>
            </View>

            {/* Ação Principal */}
            <TouchableOpacity 
              style={styles.btnCadastrar} 
              onPress={salvarCadastro} 
              activeOpacity={0.8}
            >
              <Text style={styles.btnText}>CADASTRAR</Text>
            </TouchableOpacity>

            {/* Link de alternância para Login */}
            <TouchableOpacity 
              onPress={() => navigation.navigate('Login')} 
              style={styles.btnFooter}
            >
              <Text style={styles.textFooter}>
                Já tem uma conta? <Text style={styles.textFooterDestaque}>Entrar</Text>
              </Text>
            </TouchableOpacity>

          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#001133' 
  },
  scrollContent: { 
    flexGrow: 1, 
    paddingHorizontal: 25, 
    paddingBottom: 40, 
    paddingTop: 10 
  },
  btnVoltar: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    alignSelf: 'flex-start',
    marginBottom: 15,
  },
  logoContainer: { 
    alignItems: 'center', 
    marginBottom: 35 
  },
  logo: { 
    width: '100%', 
    height: 120 
  },
  subtitle: { 
    color: 'rgba(255,255,255,0.5)', 
    fontSize: 13, 
    marginTop: -5, 
    letterSpacing: 0.8 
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
    backgroundColor: 'rgba(255, 102, 0, 0.12)', 
    padding: 12, 
    borderRadius: 10, 
    marginBottom: 16, 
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
    borderRadius: 14, 
    borderWidth: 1, 
    borderColor: 'rgba(255,255,255,0.1)', 
    marginBottom: 16,
    paddingHorizontal: 16,
    height: 54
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
    padding: 4 
  },
  btnCadastrar: { 
    backgroundColor: '#FF6600', 
    height: 54, 
    borderRadius: 14, 
    alignItems: 'center', 
    justifyContent: 'center', 
    marginTop: 10, 
    shadowColor: '#FF6600', 
    shadowOffset: { width: 0, height: 4 }, 
    shadowOpacity: 0.25, 
    shadowRadius: 5,
    elevation: 4
  },
  btnText: { 
    color: '#FFF', 
    fontWeight: 'bold', 
    fontSize: 16, 
    letterSpacing: 0.5 
  },
  btnFooter: { 
    marginTop: 25, 
    paddingVertical: 10 
  },
  textFooter: { 
    color: 'rgba(255,255,255,0.6)', 
    textAlign: 'center', 
    fontSize: 14 
  },
  textFooterDestaque: { 
    color: '#FF6600', 
    fontWeight: 'bold' 
  },
});