import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { criarTesouro, editarTesouro, excluirTesouro, listarTesouros } from './src/api';
import styles from './src/styles';

const vazio = { nome: '', raridade: 'Comum', quantidade: '1', descricao: '' };
const raridades = ['Comum', 'Raro', 'Épico', 'Lendário', 'Supremo'];
function Botao({ titulo, onPress, secundario, perigo, disabled }) {
  return <Pressable accessibilityRole="button" accessibilityState={{ disabled: !!disabled }} disabled={disabled} onPress={onPress}
    style={({ pressed }) => [styles.button, secundario && styles.secondary, perigo && styles.danger, { opacity: disabled ? 0.5 : pressed ? 0.7 : 1 }]}>
    <Text style={[styles.buttonText, secundario && styles.secondaryText]}>{titulo}</Text>
  </Pressable>;
}
export default function App() {
  const [tesouros, setTesouros] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [formulario, setFormulario] = useState(false);
  const [editando, setEditando] = useState(null);
  const [dados, setDados] = useState(vazio);
  const [excluindo, setExcluindo] = useState(null);
  const [erro, setErro] = useState('');
  const [aviso, setAviso] = useState('');
  const trava = useRef(false);

  async function carregar() {
    setCarregando(true); setErro(''); setAviso('');
    try { setTesouros(await listarTesouros()); }
    catch (e) { setErro(e.message); }
    finally { setCarregando(false); }
  }
  useEffect(() => { carregar(); }, []);
  function abrir(item) {
    setErro(''); setAviso(''); setEditando(item?._id || null);
    setDados(item ? { nome: item.nome, raridade: item.raridade, quantidade: String(item.quantidade), descricao: item.descricao } : { ...vazio });
    setFormulario(true);
  }
  function campo(nome, valor) { setDados(atual => ({ ...atual, [nome]: valor })); }
  async function salvar() {
    if (trava.current) return;
    const quantidade = Number(dados.quantidade);
    if (!dados.nome.trim() || !/^\d+$/.test(dados.quantidade) || quantidade < 1 || quantidade > 9999) {
      setErro('Preencha o nome e uma quantidade inteira entre 1 e 9999.'); return;
    }
    trava.current = true; setSalvando(true); setErro('');
    try {
      const payload = { ...dados, nome: dados.nome.trim(), quantidade };
      const item = editando ? await editarTesouro(editando, payload) : await criarTesouro(payload);
      setTesouros(atual => editando ? atual.map(t => t._id === item._id ? item : t) : [item, ...atual]);
      setFormulario(false); setAviso(editando ? 'Tesouro atualizado.' : 'Tesouro cadastrado.');
    } catch (e) { setErro(e.message); }
    finally { trava.current = false; setSalvando(false); }
  }
  async function excluir() {
    if (trava.current) return;
    trava.current = true; setSalvando(true); setErro(''); setAviso('');
    try {
      await excluirTesouro(excluindo._id);
      setTesouros(atual => atual.filter(t => t._id !== excluindo._id));
      setAviso('Tesouro excluído.');
    } catch (e) { setErro(e.message); }
    finally { setExcluindo(null); trava.current = false; setSalvando(false); }
  }
  return <SafeAreaProvider><SafeAreaView style={styles.safe}>
    <StatusBar style="dark" />
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
        <View style={styles.header}><Text style={styles.title}>Treasure Hunt</Text><Text style={styles.subtitle}>Minha coleção de tesouros</Text></View>
        {erro ? <Text accessibilityRole="alert" style={styles.error}>{erro}</Text> : null}
        {aviso ? <Text accessibilityLiveRegion="polite" style={styles.notice}>{aviso}</Text> : null}
        {formulario ? <View style={styles.card}>
          <Text style={styles.itemTitle}>{editando ? 'Editar tesouro' : 'Novo tesouro'}</Text>
          <Text style={styles.label}>Nome *</Text>
          <TextInput accessibilityLabel="Nome do tesouro" style={styles.input} value={dados.nome} onChangeText={v => campo('nome', v)} maxLength={80} editable={!salvando} placeholder="Ex.: Mapa do tesouro" />
          <Text style={styles.label}>Raridade *</Text>
          <View style={styles.row}>{raridades.map(r => <Pressable key={r} accessibilityRole="radio" accessibilityState={{ checked: dados.raridade === r, disabled: salvando }} disabled={salvando} onPress={() => campo('raridade', r)} style={[styles.chip, dados.raridade === r && styles.selected]}><Text style={styles.text}>{r}</Text></Pressable>)}</View>
          <Text style={styles.label}>Quantidade *</Text>
          <TextInput accessibilityLabel="Quantidade" style={styles.input} keyboardType="number-pad" value={dados.quantidade} onChangeText={v => campo('quantidade', v)} maxLength={4} editable={!salvando} />
          <Text style={styles.label}>Descrição</Text>
          <TextInput accessibilityLabel="Descrição" style={[styles.input, { minHeight: 90, textAlignVertical: 'top' }]} multiline value={dados.descricao} onChangeText={v => campo('descricao', v)} maxLength={500} editable={!salvando} placeholder="Onde você encontrou este tesouro?" />
          <Botao titulo={salvando ? 'Salvando...' : 'Salvar'} onPress={salvar} disabled={salvando} />
          <Botao titulo="Cancelar" secundario disabled={salvando} onPress={() => { setFormulario(false); setErro(''); }} />
        </View> : <>
          <View style={styles.row}><Botao titulo="Novo tesouro" onPress={() => abrir()} disabled={carregando} /><Botao titulo="Atualizar lista" secundario onPress={carregar} disabled={carregando} /></View>
          <Text style={styles.text}>{tesouros.length} registro(s) na coleção</Text>
          {carregando ? <ActivityIndicator size="large" color="#735522" /> : <>
            {!tesouros.length && !erro && <View style={styles.card}><Text style={styles.itemTitle}>Sua coleção está vazia</Text><Text style={styles.text}>Toque em Novo tesouro para cadastrar o primeiro item.</Text></View>}
            {tesouros.map(item => <View key={item._id} style={styles.card}>
              <Text style={styles.itemTitle}>{item.nome}</Text><Text style={styles.text}>{item.raridade} · Quantidade: {item.quantidade}</Text>
              {item.descricao ? <Text style={styles.text}>{item.descricao}</Text> : null}
              <View style={styles.row}><Botao titulo="Editar" secundario onPress={() => abrir(item)} /><Botao titulo="Excluir" perigo onPress={() => setExcluindo(item)} /></View>
            </View>)}
          </>}
        </>}
      </ScrollView>
    </KeyboardAvoidingView>
    <Modal visible={!!excluindo} transparent animationType="fade" onRequestClose={() => { if (!salvando) setExcluindo(null); }}>
      <View style={styles.overlay}><View style={styles.card}><Text style={styles.itemTitle}>Excluir tesouro?</Text><Text style={styles.text}>O registro “{excluindo?.nome}” será removido da coleção.</Text>
        <Botao titulo={salvando ? 'Excluindo...' : 'Confirmar exclusão'} perigo disabled={salvando} onPress={excluir} />
        <Botao titulo="Cancelar" secundario disabled={salvando} onPress={() => setExcluindo(null)} />
      </View></View>
    </Modal>
  </SafeAreaView></SafeAreaProvider>;
}
