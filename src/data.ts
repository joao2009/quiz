import { Question } from './types';

export const QUESTIONS: Question[] = [
  {
    id: "q1",
    text: "1. No evento Screen1.Initialize, qual ação é realizada com o Clock1?",
    options: [
      { key: "A", text: "A) O relógio é iniciado automaticamente" },
      { key: "B", text: "B) O Timer é desativado" },
      { key: "C", text: "C) O Timer é apagado" },
      { key: "D", text: "D) O relógio é reiniciado" }
    ],
    correctAnswer: "B",
    explanation: "No bloco 'when Screen1.Initialize do', é chamada a ação 'set Clock1.Timer Enabled to false', o que desativa temporariamente o timer do relógio no início."
  },
  {
    id: "q2",
    text: "2. Qual componente detecta os passos do usuário?",
    options: [
      { key: "A", text: "A) Tiny_DB1" },
      { key: "B", text: "B) Notifier1" },
      { key: "C", text: "C) Pedometer1" },
      { key: "D", text: "D) Clock1" }
    ],
    correctAnswer: "C",
    explanation: "O componente 'Pedometer1' (Pedômetro) é o responsável por registrar os movimentos físicos, gerenciando o evento 'when Pedometer1.Walk Step'."
  },
  {
    id: "q3",
    text: "3. O que acontece quando btnIniciar é clicado?",
    options: [
      { key: "A", text: "A) O aplicativo fecha" },
      { key: "B", text: "B) O pedômetro inicia" },
      { key: "C", text: "C) O histórico é apagado" },
      { key: "D", text: "D) A tela muda" }
    ],
    correctAnswer: "B",
    explanation: "Ao acionar 'when btnIniciar.Click do', o app executa o bloco 'call Pedometer1.Start' para começar a contar as passadas."
  },
  {
    id: "q4",
    text: "4. O que acontece com os botões ao iniciar?",
    options: [
      { key: "A", text: "A) Ambos somem" },
      { key: "B", text: "B) btnParar desaparece" },
      { key: "C", text: "C) btnIniciar some e btnParar aparece" },
      { key: "D", text: "D) Nada muda" }
    ],
    correctAnswer: "C",
    explanation: "Com o início da corrida, 'btnIniciar.Visible' é definido como 'false' (oculto) e 'btnParar.Visible' é definido como 'true' (exibido)."
  },
  {
    id: "q5",
    text: "5. O que é mostrado no lblDistancia?",
    options: [
      { key: "A", text: "A) Velocidade" },
      { key: "B", text: "B) Distância percorrida" },
      { key: "C", text: "C) Horário atual" },
      { key: "D", text: "D) Número de corridas" }
    ],
    correctAnswer: "B",
    explanation: "No evento de passo, o bloco 'set lblDistancia.Text to get distance' atualiza a tela com o valor numérico da distância percorrida."
  },
  {
    id: "q6",
    text: "6. Qual componente exibe a caixa de diálogo?",
    options: [
      { key: "A", text: "A) List_View1" },
      { key: "B", text: "B) Clock1" },
      { key: "C", text: "C) Notifier1" },
      { key: "D", text: "D) Tiny_DB1" }
    ],
    correctAnswer: "C",
    explanation: "O botão Parar ativa o bloco 'call Notifier1.Show Choose Dialog' para questionar se o recorde de corrida deve ser salvo."
  },
  {
    id: "q7",
    text: "7. Em qual estrutura os dados são armazenados?",
    options: [
      { key: "A", text: "A) Texto simples" },
      { key: "B", text: "B) Banco SQL" },
      { key: "C", text: "C) Lista" },
      { key: "D", text: "D) Variável numérica" }
    ],
    correctAnswer: "C",
    explanation: "A variável global 'varHistorico' é inicializada como uma lista vazia usando 'create empty list', servindo para acumular registros de corrida."
  },
  {
    id: "q8",
    text: "8. Qual tag é usada no Tiny_DB1?",
    options: [
      { key: "A", text: "A) corrida123" },
      { key: "B", text: "B) historico" },
      { key: "C", text: "C) bdCorrida" },
      { key: "D", text: "D) salvarCorrida" }
    ],
    correctAnswer: "C",
    explanation: "O banco armazena e lê os registros usando o identificador de tag texto literal 'bdCorrida'."
  },
  {
    id: "q9",
    text: "9. O que acontece ao clicar em btnHistorico?",
    options: [
      { key: "A", text: "A) O app reinicia" },
      { key: "B", text: "B) O histórico aparece" },
      { key: "C", text: "C) O histórico é apagado" },
      { key: "D", text: "D) O pedômetro inicia" }
    ],
    correctAnswer: "B",
    explanation: "O bloco oculta a tela de corrida ('set telaCorrida.Visible to false') e ativa a visualização da tela de histórico ('set TelaHistorico.Visible to true')."
  },
  {
    id: "q10",
    text: "10. Qual componente mostra os registros salvos?",
    options: [
      { key: "A", text: "A) Label1" },
      { key: "B", text: "B) Image1" },
      { key: "C", text: "C) List_View1" },
      { key: "D", text: "D) Spinner1" }
    ],
    correctAnswer: "C",
    explanation: "O componente 'List_View1' é responsável por exibir os elementos recuperados do Tiny_DB1 por meio do comando 'set List_View1.Elements to'."
  }
];
