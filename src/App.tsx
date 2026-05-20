import React, { useState, useEffect, useRef } from 'react';
import { doc, setDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { QUESTIONS } from './data';
import KodularBlocks from './components/KodularBlocks';
import Leaderboard from './components/Leaderboard';
import {
  Trophy,
  Play,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  Sparkles,
  BookOpen,
  Info,
  ChevronRight,
  Award,
  ShieldCheck
} from 'lucide-react';

export default function App() {
  // Screen views: 'welcome' | 'quiz' | 'result'
  const [view, setView] = useState<'welcome' | 'quiz' | 'result'>('welcome');
  const [nickname, setNickname] = useState('');
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [timeTaken, setTimeTaken] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [latestScore, setLatestScore] = useState<number | null>(null);
  
  // Highlight question mapping to blocks diagram
  const [activeQuestionId, setActiveQuestionId] = useState<string | null>(null);

  // Timer Ref
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Sync active question id for block highlight
  useEffect(() => {
    if (view === 'quiz') {
      setActiveQuestionId(QUESTIONS[currentQuestionIdx].id);
    } else {
      setActiveQuestionId(null);
    }
  }, [view, currentQuestionIdx]);

  // Handle countdown/timer
  useEffect(() => {
    if (view === 'quiz') {
      setTimeTaken(0);
      timerRef.current = setInterval(() => {
        setTimeTaken((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [view]);

  const handleStartQuiz = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = nickname.trim();
    if (!cleanName) return;
    setNickname(cleanName);
    setSelectedAnswers({});
    setCurrentQuestionIdx(0);
    setView('quiz');
  };

  const handleSelectOption = (questionId: string, optionKey: string) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: optionKey,
    }));
  };

  const handleNext = () => {
    if (currentQuestionIdx < QUESTIONS.length - 1) {
      setCurrentQuestionIdx((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentQuestionIdx > 0) {
      setCurrentQuestionIdx((prev) => prev - 1);
    }
  };

  const calculateScore = () => {
    let points = 0;
    QUESTIONS.forEach((q) => {
      if (selectedAnswers[q.id] === q.correctAnswer) {
        points++;
      }
    });
    return points;
  };

  const handleSubmitQuiz = async () => {
    setIsSubmitting(true);
    const finalScore = calculateScore();
    setLatestScore(finalScore);

    // Save score to Firestore database
    const scoresColRef = collection(db, 'scores');
    const newDocRef = doc(scoresColRef);
    const scoreId = newDocRef.id;

    try {
      await setDoc(newDocRef, {
        name: nickname,
        score: finalScore,
        timeTaken: timeTaken,
        answers: selectedAnswers,
        createdAt: serverTimestamp(),
      });
      setView('result');
    } catch (error) {
      console.error('Falha ao registrar pontuação no Firebase Firestore:', error);
      try {
        // Enforce guidelines' strict error wrapper
        handleFirestoreError(error, OperationType.CREATE, `scores/${scoreId}`);
      } catch (err: any) {
        alert(`Erro de banco de dados: ${err.message}`);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatSeconds = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Skip / Navigation jump from blocks diagram helper click
  const handleJumpToQuestion = (qId: string) => {
    const idx = QUESTIONS.findIndex((q) => q.id === qId);
    if (idx !== -1) {
      if (view === 'welcome') {
        // Just let them know, or start quiz
      } else {
        setCurrentQuestionIdx(idx);
      }
    }
  };

  const activeQuestion = QUESTIONS[currentQuestionIdx];
  const allAnswered = QUESTIONS.every((q) => selectedAnswers[q.id] !== undefined);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Navbar Banner */}
      <header className="bg-gradient-to-r from-orange-600 via-orange-500 to-amber-500 text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-4.5 flex flex-col sm:flex-row justify-between items-center gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/15 rounded-xl border border-white/10">
              <BookOpen className="w-6 h-6 text-amber-200" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">Quiz Código Kodular</h1>
              <p className="text-xs text-orange-100 font-mono">Desafio de Algoritmos & Persistência Local</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs font-mono bg-orange-700/35 px-3 py-1.5 rounded-lg border border-orange-400/20">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-ping"></span>
            <span>Estúdio de Programação Ativo</span>
          </div>
        </div>
      </header>

      {/* Main Grid Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col gap-8">
        
        {/* Upper Dashboard Grid: Left Block reference, Right Quiz module */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] xl:grid-cols-[1.2fr_1fr] gap-6 items-start">
          
          {/* Column Left: Visual Blocks Diagram Ref */}
          <div className="lg:sticky lg:top-6 flex flex-col gap-4">
            <KodularBlocks
              highlightedQuestionId={activeQuestionId}
              onSelectQuestion={handleJumpToQuestion}
            />
          </div>

          {/* Column Right: Gamified Quiz Card */}
          <div className="flex flex-col gap-6">
            
            {/* View 1: Welcome / Nickname Input */}
            {view === 'welcome' && (
              <div className="bg-white rounded-2xl border border-orange-100 shadow-md p-6 sm:p-8 flex flex-col gap-6" id="welcome_card">
                <div className="text-center space-y-2">
                  <div className="inline-block p-3.5 bg-orange-50 rounded-2xl border border-orange-100 mb-2">
                    <Trophy className="w-10 h-10 text-orange-500 animate-bounce" />
                  </div>
                  <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight">Quiz de Blocos Kodular & TinyDB</h2>
                  <p className="text-gray-500 text-sm max-w-sm mx-auto">
                    Teste seu conhecimento sobre lógica, variáveis globais, pedômetro e integração com banco local Tiny_DB1.
                  </p>
                </div>

                {/* Instructions Box */}
                <div className="bg-orange-50/50 rounded-xl p-4 border border-orange-100 text-xs text-orange-950 flex flex-col gap-2.5">
                  <span className="font-bold uppercase tracking-wider text-orange-900 font-mono">Regras do Desafio:</span>
                  <ul className="space-y-1.5 list-disc pl-4 text-orange-950/80">
                    <li>O quiz contém exatamente <strong>10 questões de múltipla escolha</strong> baseadas na imagem ao lado.</li>
                    <li>Sua classificação é baseada no <strong>número de acertos</strong>.</li>
                    <li>O <strong>tempo total decorrido</strong> serve como critério de desempate no ranking em tempo real!</li>
                    <li>Uma vez submetida, sua pontuação será gravada e ficará visível de maneira imutável para todos.</li>
                  </ul>
                </div>

                <form onSubmit={handleStartQuiz} className="flex flex-col gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2 font-mono">
                      Digite seu apelido ou nome *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={30}
                      value={nickname}
                      onChange={(e) => setNickname(e.target.value)}
                      placeholder="Ex: João Dev, MariaBlocks, Algoritmo_X..."
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500 placeholder-gray-400 font-medium transition-all text-sm"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-4.5 bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-700 hover:to-amber-600 text-white font-bold rounded-xl text-md transition-all shadow-md group hover:shadow-lg flex items-center justify-center gap-2"
                  >
                    <Play className="w-5 h-5 fill-current" />
                    <span>INICIAR DESAFIO</span>
                  </button>
                </form>
              </div>
            )}

            {/* View 2: Active Exam Mode */}
            {view === 'quiz' && (
              <div className="bg-white rounded-2xl border border-orange-100 shadow-md p-6 flex flex-col gap-6" id="quiz_card">
                
                {/* Exam State Indicator Header */}
                <div className="flex justify-between items-center bg-orange-50/60 p-3 rounded-xl border border-orange-100 shrink-0">
                  <div className="flex items-center gap-2Text text-xs font-mono">
                    <span className="text-gray-400 font-bold uppercase">Dev:</span>
                    <strong className="text-orange-950">{nickname}</strong>
                  </div>
                  
                  {/* Digital Clock */}
                  <div className="flex items-center gap-1.5 px-3 py-1 font-mono text-sm bg-orange-700 text-white rounded-lg font-bold shadow-sm">
                    <Clock className="w-4 h-4 text-orange-200 animate-spin-slow" />
                    <span>{formatSeconds(timeTaken)}</span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div>
                  <div className="flex justify-between text-xs text-gray-400 mb-1.5 font-bold font-mono">
                    <span>PROGRESSO</span>
                    <span>{currentQuestionIdx + 1} DE {QUESTIONS.length} PERGUNTAS</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-orange-600 to-amber-500 transition-all duration-300"
                      style={{ width: `${((currentQuestionIdx + 1) / QUESTIONS.length) * 100}%` }}
                    ></div>
                  </div>
                </div>

                {/* Question Body */}
                <div className="space-y-4">
                  <h3 className="font-bold text-[16px] text-slate-800 leading-tight">
                    {activeQuestion.text}
                  </h3>

                  {/* Options List */}
                  <div className="flex flex-col gap-2.5">
                    {activeQuestion.options.map((option) => {
                      const isSelected = selectedAnswers[activeQuestion.id] === option.key;
                      return (
                        <button
                          key={option.key}
                          type="button"
                          onClick={() => handleSelectOption(activeQuestion.id, option.key)}
                          className={`w-full text-left p-3.5 rounded-xl border text-sm transition-all flex items-start gap-3 cursor-pointer group ${
                            isSelected
                              ? 'bg-amber-100/50 border-amber-300 ring-2 ring-amber-300 text-amber-950 font-semibold'
                              : 'bg-slate-50 hover:bg-orange-100/40 border-gray-150 hover:border-orange-200 text-gray-700'
                          }`}
                        >
                          <span className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 text-[10px] font-mono font-bold ${
                            isSelected
                              ? 'bg-amber-600 text-white border-transparent'
                              : 'bg-white text-gray-400 border-gray-300 group-hover:border-orange-300'
                          }`}>
                            {option.key}
                          </span>
                          <span>{option.text.substring(3)}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Question Navigation Controls */}
                <div className="flex justify-between gap-3 pt-2 mt-auto border-t border-gray-100">
                  <button
                    type="button"
                    onClick={handlePrev}
                    disabled={currentQuestionIdx === 0}
                    className="px-4 py-3 border border-gray-200 hover:border-orange-200 hover:bg-orange-50/55 rounded-xl text-gray-500 hover:text-orange-950 text-xs md:text-sm font-bold disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:border-gray-200 flex items-center gap-1 cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Anterior</span>
                  </button>

                  {currentQuestionIdx < QUESTIONS.length - 1 ? (
                    <button
                      type="button"
                      onClick={handleNext}
                      className="px-5 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs md:text-sm font-bold flex items-center gap-1 cursor-pointer ml-auto"
                    >
                      <span>Próxima</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSubmitQuiz}
                      disabled={!allAnswered || isSubmitting}
                      className="px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-500 hover:from-green-700 hover:to-emerald-600 text-white rounded-xl text-xs sm:text-sm font-bold shadow-md hover:shadow-lg disabled:opacity-50 disabled:hover:from-green-600 disabled:hover:to-emerald-500 flex items-center gap-1.5 cursor-pointer ml-auto transition-all"
                    >
                      {isSubmitting ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          <span>Enviando...</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          <span>FINALIZAR QUIZ</span>
                        </>
                      )}
                    </button>
                  )}
                </div>

                {/* Warning placeholder for missing answers */}
                {!allAnswered && currentQuestionIdx === QUESTIONS.length - 1 && (
                  <p className="text-[11px] text-amber-600 leading-tight bg-amber-50 rounded-lg p-2.5 border border-amber-200 font-medium">
                    ⚠️ Responda a todas as 10 perguntas antes de poder finalizar o desafio e registrar seu nome no ranking. Use as setas para rever!
                  </p>
                )}
              </div>
            )}

            {/* View 3: Quiz Finished & Gabarito Summary */}
            {view === 'result' && latestScore !== null && (
              <div className="bg-white rounded-2xl border border-orange-100 shadow-md p-6 sm:p-7 flex flex-col gap-6" id="result_card">
                
                {/* Result Hero Header */}
                <div className="text-center space-y-2">
                  <div className="inline-block p-4 bg-green-50 rounded-2xl border border-green-100 mb-1">
                    <Award className="w-9 h-9 text-green-600 animate-pulse" />
                  </div>
                  <h2 className="text-2xl font-black text-slate-800 tracking-tight">Desafio Concluído!</h2>
                  <p className="text-gray-400 font-mono text-xs">Desenvolvedor: {nickname}</p>
                </div>

                {/* Large visual stats gauges */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-green-50/50 p-4 rounded-xl border border-green-150 text-center flex flex-col justify-center">
                    <span className="text-[10px] font-bold uppercase text-green-700 tracking-wider font-mono">Seu Resultado</span>
                    <div className="text-3xl font-extrabold text-green-600 mt-1">{latestScore} / 10</div>
                    <span className="text-[11px] text-green-700/80 font-medium mt-1">Aproveitamento de {latestScore * 10}%</span>
                  </div>
                  <div className="bg-slate-50/50 p-4 rounded-xl border border-gray-150 text-center flex flex-col justify-center">
                    <span className="text-[10px] font-bold uppercase text-slate-500 tracking-wider font-mono">Tempo de Prova</span>
                    <div className="text-2xl font-bold text-slate-800 mt-1 font-mono">{formatSeconds(timeTaken)}</div>
                    <span className="text-[11px] text-gray-500 mt-1 font-medium">Classificado no Placar</span>
                  </div>
                </div>

                {/* Score Message Feedback */}
                <div className="p-3.5 bg-orange-50 border border-orange-150 rounded-xl text-center text-xs text-orange-950 font-medium leading-relaxed">
                  {latestScore === 10 ? (
                    <span>🥇 Incrível! Você atingiu a nota máxima de <strong>10/10</strong> acertos. Lógica digna de engenheiro sênior Kodular! Parabéns.</span>
                  ) : latestScore >= 7 ? (
                    <span>🏅 Excepcional! Você acertou <strong>{latestScore}/10</strong>. Suas habilidades analíticas com blocos de programação são fantásticas.</span>
                  ) : latestScore >= 5 ? (
                    <span>👍 Bom trabalho! Você marcou <strong>{latestScore}/10</strong>. Com mais um pouco de estudo na guia do diagrama ao lado, você atinge o topo.</span>
                  ) : (
                    <span>💪 Continue tentando! Você obteve <strong>{latestScore}/10</strong>. Estude os blocos interativos à esquerda e tente novamente para melhorar sua nota.</span>
                  )}
                </div>

                {/* Invariant Statement Info */}
                <div className="text-[10px] text-gray-400 bg-gray-50 border border-gray-250 rounded-lg p-2.5 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Sua nota e tempo foram devidamente gravados no Firestore de forma permanente nas regras de segurança!</span>
                </div>

                {/* Restart Trigger CTA */}
                <button
                  type="button"
                  onClick={() => {
                    setView('welcome');
                  }}
                  className="w-full py-4 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl text-sm transition-all shadow shadow-orange-500/20 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>TENTAR NOVAMENTE</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Real-time Global Leaderboard Board */}
        <div className="w-full">
          <Leaderboard />
        </div>
      </main>

      {/* Footer Branding Credit */}
      <footer className="bg-slate-800 text-slate-400 py-6 text-xs text-center border-t border-slate-700 font-mono mt-auto shrink-0">
        <div className="max-w-7xl mx-auto px-4 flex flex-col gap-2">
          <p>© 2026 Quiz Kodular. Todos os direitos reservados.</p>
          <p className="text-slate-500 text-[10px]">
            Conectado com Firebase Firestore Multi-tenant e Regras de Segurança Hardened ABAC.
          </p>
        </div>
      </footer>
    </div>
  );
}
