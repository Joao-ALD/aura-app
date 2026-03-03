import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Pressable, Vibration, Alert } from 'react-native';
import { Audio } from 'expo-av';
import { useKeepAwake } from 'expo-keep-awake';
import axios from 'axios';

/**
 * Aura - App de Segurança Pessoal (Modo Furtivo)
 *
 * Este componente principal implementa um "Modo Furtivo" onde o ecrã
 * fica totalmente preto, parecendo que o telemóvel está bloqueado.
 * Ao premir e segurar o ecrã por 3 segundos, a gravação de áudio é ativada discretamente.
 */
export default function App() {
  // Fase 3: Impede que o ecrã bloqueie sozinho enquanto a app está aberta
  useKeepAwake();

  // Estados da Aplicação
  const [permissionGranted, setPermissionGranted] = useState(false); // Armazena se a permissão do microfone foi concedida
  const [recording, setRecording] = useState(null); // Armazena o objeto de gravação atual
  const [isRecording, setIsRecording] = useState(false); // Indica se está a gravar no momento

  // Fase 2: Configuração de Permissões
  useEffect(() => {
    // Função assíncrona para solicitar permissão ao iniciar o componente
    const requestPermissions = async () => {
      try {
        const permission = await Audio.requestPermissionsAsync();

        if (permission.status === 'granted') {
          setPermissionGranted(true);
          // Log estratégico exigido na Fase 6
          console.log("Permissão de microfone concedida");
        } else {
          setPermissionGranted(false);
          Alert.alert(
            "Permissão Negada",
            "A aplicação precisa de acesso ao microfone para a funcionalidade de gravação."
          );
          console.log("Permissão de microfone negada");
        }
      } catch (error) {
        console.error("Erro ao solicitar permissão:", error);
      }
    };

    requestPermissions();
  }, []);

  // Fase 4: Lógica de Gravação de Áudio
  const startRecording = async () => {
    try {
      // Bloqueia se não tiver permissão
      if (!permissionGranted) {
        Alert.alert("Erro", "Permissão de microfone necessária para gravar.");
        return;
      }

      // Configura o modo de áudio para permitir a gravação em segundo plano (background)
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
        staysActiveInBackground: true, // Útil para manter o áudio ativo
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
      });

      // Inicia a gravação com qualidade alta
      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );

      setRecording(recording);
      setIsRecording(true);

      // Log estratégico exigido na Fase 6
      console.log("Gravação iniciada");

    } catch (err) {
      console.error("Falha ao iniciar a gravação:", err);
    }
  };

  const stopRecording = async () => {
    try {
      if (!recording) return;

      setIsRecording(false);

      // Para a gravação e descarrega o ficheiro da memória
      await recording.stopAndUnloadAsync();

      // Obtém o URI local do ficheiro de áudio gerado
      const uri = recording.getURI();
      setRecording(null);

      // Log estratégico exigido na Fase 6
      console.log(`Gravação parada. URI: ${uri}`);

      // Fase 5: Integração com a IA
      if (uri) {
        await sendAudioToAI(uri);
      }
    } catch (err) {
      console.error("Falha ao parar a gravação:", err);
    }
  };

  // Fase 5: Estrutura de Integração com a IA (Preparação)
  const sendAudioToAI = async (fileUri) => {
    // Log estratégico exigido na Fase 6
    console.log("A enviar ficheiro para a IA...");

    try {
      // Monta a estrutura base do FormData contendo o ficheiro de áudio
      const formData = new FormData();

      // Adiciona o ficheiro ao FormData.
      // Nota: o nome e o tipo do ficheiro podem variar, usamos um genérico 'audio.m4a' ou 'audio.wav'.
      formData.append('file', {
        uri: fileUri,
        name: 'recording.m4a',
        type: 'audio/m4a'
      });

      // Estrutura de um pedido POST utilizando axios
      const response = await axios.post('URL_DA_API_AQUI', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          // 'Authorization': 'Bearer SEU_TOKEN_AQUI' // Se necessário
        }
      });

      console.log("Resposta da IA:", response.data);
    } catch (error) {
      // Captura e regista erros na tentativa de enviar para a IA
      console.error("Erro ao enviar áudio para a IA:", error);
    }
  };

  // Handler para o evento de "toque longo" no ecrã
  const handleLongPress = () => {
    // Feedback tátil com uma vibração curta
    Vibration.vibrate(50); // vibra por 50 milissegundos

    if (isRecording) {
      // Se já estiver a gravar, um novo toque longo de 3 segundos para a gravação
      stopRecording();
    } else {
      // Caso contrário, inicia a gravação
      startRecording();
    }
  };

  // Renderiza a Interface do "Modo Furtivo" (Fase 3)
  return (
    <Pressable
      style={styles.container}
      delayLongPress={3000} // Configurado para acionar o onLongPress após 3 segundos
      onLongPress={handleLongPress}
    >
      {/* O interior é mantido vazio para que o ecrã fique inteiramente preto */}
      <View style={styles.blackScreen} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1, // Ocupa 100% do ecrã
    backgroundColor: '#000000', // Cor de fundo totalmente preta
  },
  blackScreen: {
    flex: 1,
  }
});
