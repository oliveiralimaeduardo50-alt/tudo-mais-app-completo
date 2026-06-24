import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Image, 
  TextInput, 
  ScrollView,
  Animated, 
  Dimensions, 
  StatusBar,
  Platform,
  Alert
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons, FontAwesome } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { useCarrinho } from '../context/CarrinhoContext';
import { Linking } from 'react-native';

const { width } = Dimensions.get('window');
const categorias = ['TODOS', 'LIMPEZA', 'DESCARTÁVEIS', 'UTILIDADES'];

export default function Home({ navigation }) {
  // Consumo do contexto global do carrinho de compras e produtos
  const { produtos, carrinho, alterarQuantidade, totalItens } = useCarrinho();
  
  // Estados para controle de filtros, busca e comportamento do menu lateral
  const [categoriaAtiva, setCategoriaAtiva] = useState('TODOS');
  const [busca, setBusca] = useState('');
  const [menuAberto, setMenuAberto] = useState(false);
  const [userEmail, setUserEmail] = useState('cliente@exemplo.com');
  
  // Referência animada para controle da posição X do menu lateral (Drawer)
  const animacaoMenu = useRef(new Animated.Value(-width * 0.7)).current;
  const insets = useSafeAreaInsets();

  // Executa a animação de abertura ou fechamento do menu lateral
  const toggleMenu = () => {
    const paraValor = menuAberto ? -width * 0.7 : 0;
    Animated.timing(animacaoMenu, { 
      toValue: paraValor, 
      duration: 300, 
      useNativeDriver: false 
    }).start();
    setMenuAberto(!menuAberto);
  };

  // Recupera o e-mail do usuário autenticado no armazenamento local
  const carregarEmail = async () => {
    try {
      const emailSalvo = await AsyncStorage.getItem('@usuario_email');
      if (emailSalvo) {
        setUserEmail(emailSalvo);
      } else {
        setUserEmail('cliente@exemplo.com');
      }
    } catch (error) {
      console.log('Erro ao buscar email:', error);
    }
  };

  // Carrega os dados do usuário na montagem do componente
  useEffect(() => {
    carregarEmail();
  }, []);

  // Recarrega os dados do usuário sempre que a tela receber foco de navegação
  useFocusEffect(
    useCallback(() => {
      carregarEmail();
    }, [])
  );

  // Filtra os produtos por categoria selecionada e texto digitado no campo de busca
  const produtosFiltrados = produtos.filter(p =>
    (categoriaAtiva === 'TODOS' || p.categoria === categoriaAtiva) &&
    p.nome.toLowerCase().includes(busca.toLowerCase())
  );

  // Redireciona o usuário para o Google Maps via URL externa
  const abrirLocalizacao = () => {
    Linking.openURL("https://maps.app.goo.gl/Y6b87NozEcym22FS7");
  };

  // Abre o aplicativo do WhatsApp com uma mensagem pré-definida
  const abrirWhatsapp = () => {
    Linking.openURL(`https://wa.me/556191673962?text=${encodeURI("Olá! Gostaria de tirar uma dúvida.")}`);
  };

  // Extrai o primeiro nome do usuário antes do caractere @ do e-mail
  const nomeUsuario = userEmail.split('@')[0];

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#001133" />

      {/* MENU LATERAL (DRAWER ANIMADO) */}
      <Animated.View style={[styles.drawer, { left: animacaoMenu, paddingBottom: insets.bottom + 16 }]}>
        <View>
          {/* Seção de informações do perfil do usuário */}
          <View style={styles.drawerUserSection}>
            <View style={styles.userAvatar}>
              <MaterialCommunityIcons name="account-circle" size={36} color="#FFF" />
            </View>
            <View style={styles.userInfo}>
              <Text style={styles.userName}>Olá, {nomeUsuario}</Text>
              <Text style={styles.userEmail}>{userEmail}</Text>
            </View>
            <TouchableOpacity 
              onPress={() => Alert.alert("Aviso", "Edição de perfil disponível em breve.")}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <MaterialCommunityIcons name="cog-outline" size={22} color="rgba(255,255,255,0.5)" />
            </TouchableOpacity>
          </View>

          <View style={styles.separator} />

          {/* Links de navegação externa e recursos do menu */}
          <TouchableOpacity style={styles.drawerExtraItem} onPress={abrirLocalizacao}>
            <MaterialCommunityIcons name="map-marker-radius" size={22} color="#FF6600" style={{ marginRight: 12 }} />
            <Text style={styles.extraItemText}>Nossa Unidade</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.drawerExtraItem} onPress={abrirWhatsapp}>
            <FontAwesome name="whatsapp" size={22} color="#25D366" style={{ marginRight: 12 }} />
            <Text style={[styles.extraItemText, { color: '#25D366' }]}>Suporte WhatsApp</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.drawerExtraItem} 
            onPress={() => Alert.alert("Aviso", "Seus favoritos aparecerão aqui em breve.")}
          >
            <MaterialCommunityIcons name="heart-outline" size={22} color="rgba(255,255,255,0.7)" style={{ marginRight: 12 }} />
            <Text style={styles.extraItemText}>Favoritos</Text>
          </TouchableOpacity>
        </View>

        {/* Rodapé do menu lateral com ação de logout */}
        <View style={styles.drawerFooter}>
          <TouchableOpacity style={styles.btnSairDrawer} onPress={() => navigation.replace('Login')}>
            <MaterialCommunityIcons name="logout-variant" size={22} color="#FF6600" style={{ marginRight: 12 }} />
            <Text style={styles.logoutText}>Sair da conta</Text>
          </TouchableOpacity>
          <Text style={styles.versionText}>Versão 1.0.0 • Em desenvolvimento</Text>
        </View>
      </Animated.View>

      {/* Camada de fundo escurecida ativada quando o menu lateral está aberto */}
      {menuAberto && <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={toggleMenu} />}

      {/* CABEÇALHO DA TELA HOME */}
      <View style={styles.headerHome}>
        <View style={styles.topoHeader}>
          <TouchableOpacity onPress={toggleMenu}>
            <MaterialCommunityIcons name="menu" size={32} color="#FFF" />
          </TouchableOpacity>
          
          <Image source={require('../../assets/logo_branca.png')} style={styles.logoHome} resizeMode="contain" />
          
          {/* Botão de acesso ao carrinho com indicador de quantidade de itens */}
          <TouchableOpacity 
            onPress={() => navigation.navigate('Carrinho')}
            style={styles.cartBtnHeader}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons name="cart" size={30} color="#FF6600" />
            {totalItens > 0 && (
              <View style={styles.badgeHeader}>
                <Text style={styles.badgeTextHeader}>{totalItens}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Campo de entrada de texto para pesquisa de produtos */}
        <View style={styles.containerBusca}>
          <MaterialCommunityIcons name="magnify" size={20} color="rgba(255,255,255,0.5)" />
          <TextInput
            style={styles.inputBusca}
            placeholder="O que você procura hoje?"
            placeholderTextColor="rgba(255,255,255,0.5)"
            value={busca}
            onChangeText={setBusca}
          />
        </View>
      </View>

      {/* SELETOR HORIZONTAL DE CATEGORIAS */}
      <View style={styles.categoriesContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoriesScroll}>
          {categorias.map((cat, idx) => (
            <TouchableOpacity 
              key={idx} 
              style={[styles.categoryTab, categoriaAtiva === cat && styles.categoryTabActive]}
              onPress={() => setCategoriaAtiva(cat)}
              activeOpacity={0.7}
            >
              <Text style={[styles.categoryTabText, categoriaAtiva === cat && styles.categoryTabTextActive]}>
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* CONTEÚDO PRINCIPAL E LISTAGEM DE PRODUTOS */}
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Banner promocional ou institucional fixo */}
        <View style={styles.banner}>
          <Text style={styles.bannerTitle}>Tudo Mais+ Limpeza</Text>
          <Text style={styles.bannerSub}>Soluções completas para ambientes profissionais e residenciais.</Text>
        </View>
        
        <View style={styles.homeContent}>
          <Text style={styles.sectionTitle}>{categoriaAtiva}</Text>
          
          {/* Grid de renderização dos produtos filtrados */}
          <View style={styles.gridProdutos}>
            {produtosFiltrados.length === 0 ? (
              <View style={styles.emptySearch}>
                <MaterialCommunityIcons name="alert-circle-outline" size={40} color="rgba(255,255,255,0.4)" />
                <Text style={styles.emptySearchText}>Nenhum produto encontrado.</Text>
              </View>
            ) : (
              produtosFiltrados.map((item) => {
                const qtdNoCarrinho = carrinho[item.id] || 0;

                return (
                  <View key={item.id} style={styles.cardProduto}>
                    {/* Tag informativa do produto */}
                    <View style={styles.tagBadge}>
                      <Text style={styles.tagText}>{item.tag}</Text>
                    </View>
                    
                    <Image source={{ uri: item.imagem }} style={styles.imagemProduto} resizeMode="cover" />
                    
                    {/* Container de altura fixa para garantir simetria vertical dos cards do grid */}
                    <View style={styles.containerNomeProd}>
                      <Text style={styles.nomeProd}>{item.nome}</Text>
                    </View>
                    
                    <Text style={styles.precoProd}>R$ {item.preco.toFixed(2)}</Text>
                    
                    {/* Alternância entre seletor de quantidade interna e botão padrão de inclusão */}
                    {qtdNoCarrinho > 0 ? (
                      <View style={styles.containerContador}>
                        <TouchableOpacity 
                          style={styles.btnContadorAcao} 
                          onPress={() => alterarQuantidade(item.id, -1)}
                          activeOpacity={0.6}
                        >
                          <MaterialCommunityIcons name="minus" size={16} color="#FFF" />
                        </TouchableOpacity>
                        
                        <Text style={styles.textoQuantidade}>{qtdNoCarrinho}</Text>
                        
                        <TouchableOpacity 
                          style={styles.btnContadorAcao} 
                          onPress={() => alterarQuantidade(item.id, 1)}
                          activeOpacity={0.6}
                        >
                          <MaterialCommunityIcons name="plus" size={16} color="#FFF" />
                        </TouchableOpacity>
                      </View>
                    ) : (
                      <TouchableOpacity 
                        style={styles.btnComprar} 
                        onPress={() => alterarQuantidade(item.id, 1)}
                        activeOpacity={0.7}
                      >
                        <Text style={styles.btnComprarText}>ADICIONAR</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                );
              })
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#001133' },
  headerHome: { paddingHorizontal: 20, paddingTop: Platform.OS === 'ios' ? 5 : 15, paddingBottom: 15 },
  topoHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  
  // Propriedades do logotipo central com fator de escala aplicado
  logoHome: { 
    width: 170, 
    height: 50, 
    transform: [{ scale: 1.45 }],
    marginTop: 5
  },
  
  containerBusca: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 12, paddingHorizontal: 15, height: 45 },
  inputBusca: { flex: 1, color: '#FFF', marginLeft: 10 },
  
  categoriesContainer: { paddingVertical: 10, backgroundColor: '#001133' },
  categoriesScroll: { paddingHorizontal: 20 },
  categoryTab: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.05)', marginRight: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  categoryTabActive: { backgroundColor: '#FF6600', borderColor: '#FF6600' },
  categoryTabText: { color: 'rgba(255,255,255,0.6)', fontSize: 12, fontWeight: '700' },
  categoryTabTextActive: { color: '#FFF' },

  banner: { margin: 20, padding: 20, backgroundColor: '#001a4d', borderRadius: 15, borderLeftWidth: 5, borderLeftColor: '#FF6600' },
  bannerTitle: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
  bannerSub: { color: 'rgba(255,255,255,0.7)', fontSize: 13, marginTop: 5 },
  homeContent: { paddingHorizontal: 20 },
  sectionTitle: { color: '#FF6600', fontSize: 22, fontWeight: 'bold', marginBottom: 15 },
  gridProdutos: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  cardProduto: { backgroundColor: '#FFF', width: '48%', borderRadius: 15, padding: 12, marginBottom: 15, elevation: 5 },
  tagBadge: { position: 'absolute', top: 10, left: 10, backgroundColor: '#001133', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 5, zIndex: 1 },
  tagText: { color: '#FF6600', fontSize: 8, fontWeight: 'bold' },
  imagemProduto: { width: '100%', height: 110, borderRadius: 10, marginBottom: 10 },
  
  // Limitação de altura da caixa de texto do título para simetria visual do grid
  containerNomeProd: {
    height: 54,
    justifyContent: 'flex-start',
    marginBottom: 2,
  },
  nomeProd: { 
    color: '#333', 
    fontSize: 13, 
    fontWeight: 'bold', 
    lineHeight: 17 
  },
  
  precoProd: { color: '#001133', fontSize: 16, fontWeight: '900', marginVertical: 8 },
  btnComprar: { backgroundColor: '#FF6600', height: 36, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  btnComprarText: { color: '#FFF', fontSize: 11, fontWeight: 'bold' },
  
  containerContador: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#001133', borderRadius: 8, height: 36, overflow: 'hidden' },
  btnContadorAcao: { backgroundColor: '#FF6600', width: 32, height: '100%', justifyContent: 'center', alignItems: 'center' },
  textoQuantidade: { color: '#FFF', fontSize: 14, fontWeight: 'bold' },
  
  emptySearch: { width: '100%', alignItems: 'center', paddingVertical: 40 },
  emptySearchText: { color: 'rgba(255,255,255,0.5)', marginTop: 10, fontSize: 14 },

  cartBtnHeader: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center', position: 'relative' },
  badgeHeader: { position: 'absolute', top: 0, right: -2, backgroundColor: '#FFF', borderRadius: 9, minWidth: 18, height: 18, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 4, borderWidth: 1, borderColor: '#001133' },
  badgeTextHeader: { color: '#001133', fontSize: 10, fontWeight: 'bold' },

  drawer: { position: 'absolute', top: 0, bottom: 0, width: width * 0.7, backgroundColor: '#00081a', zIndex: 1000, paddingHorizontal: 24, paddingTop: 40, borderRightWidth: 1, borderRightColor: '#FF6600', justifyContent: 'space-between' },
  drawerUserSection: { flexDirection: 'row', alignItems: 'center', marginBottom: 24 },
  userAvatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#FF6600', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  userInfo: { flex: 1 },
  userName: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  userEmail: { color: 'rgba(255,255,255,0.6)', fontSize: 12, marginTop: 2 },
  separator: { height: 1, backgroundColor: 'rgba(255,255,255,0.08)', marginVertical: 16 },
  drawerExtraItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  extraItemText: { color: '#FFF', fontSize: 15, fontWeight: '500' },
  drawerFooter: { marginTop: 'auto', marginBottom: 0 },
  btnSairDrawer: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, marginBottom: 12 },
  logoutText: { color: '#FF6600', fontWeight: 'bold', fontSize: 14 },
  versionText: { color: 'rgba(255,255,255,0.3)', fontSize: 11, textAlign: 'center', marginBottom: 8 },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.7)', zIndex: 999 },
});