import React, { useState, useEffect } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { QuizAttempt } from '../types';
import { Trophy, Search, Clock, Award, Calendar, CheckCircle2, XCircle } from 'lucide-react';

export default function Leaderboard() {
  const [scores, setScores] = useState<QuizAttempt[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [firestoreError, setFirestoreError] = useState<string | null>(null);
  const [detailAttempt, setDetailAttempt] = useState<QuizAttempt | null>(null);

  useEffect(() => {
    const scoresCollectionRef = collection(db, 'scores');

    // Safe Realtime query
    const unsubscribe = onSnapshot(
      scoresCollectionRef,
      (snapshot) => {
        const scoresList: QuizAttempt[] = [];
        snapshot.forEach((doc) => {
          const data = doc.data();
          scoresList.push({
            id: doc.id,
            name: data.name,
            score: data.score,
            timeTaken: data.timeTaken,
            answers: data.answers || {},
            createdAt: data.createdAt,
          });
        });

        // Client-side Sort to prevent Composite Index requirement
        // Rank by highest score, then by fastest time taken
        scoresList.sort((a, b) => {
          if (b.score !== a.score) {
            return b.score - a.score;
          }
          return a.timeTaken - b.timeTaken;
        });

        setScores(scoresList);
        setLoading(false);
        setFirestoreError(null);
      },
      (error) => {
        setLoading(false);
        try {
          handleFirestoreError(error, OperationType.LIST, 'scores');
        } catch (err: any) {
          setFirestoreError(err.message);
        }
      }
    );

    return () => unsubscribe();
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const formatDate = (timestamp: any) => {
    if (!timestamp) return '-';
    // If it's a Firestore Timestamp
    if (timestamp.seconds) {
      const date = new Date(timestamp.seconds * 1000);
      return date.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
    const date = new Date(timestamp);
    return isNaN(date.getTime()) ? '-' : date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const filteredScores = scores.filter((entry) =>
    entry.name.toLowerCase().includes(search.toLowerCase())
  );

  // Split into Top 3 for Podium and the rest for list
  const podium = filteredScores.slice(0, 3);
  const runnersUp = filteredScores.slice(3);

  // Podium position config
  const getPodiumConfig = (idx: number) => {
    switch (idx) {
      case 0:
        return {
          orderClass: 'order-2 scale-110 sm:scale-[1.12]',
          heightClass: 'h-40 sm:h-44 bg-gradient-to-t from-amber-200 to-amber-50 border-amber-300',
          badgeClass: 'bg-amber-500 text-white',
          medalText: '🥇',
          rankText: '1º Lugar',
          borderClass: 'border-amber-400'
        };
      case 1:
        return {
          orderClass: 'order-1 scale-100',
          heightClass: 'h-32 sm:h-36 bg-gradient-to-t from-slate-200 to-slate-50 border-slate-300',
          badgeClass: 'bg-slate-400 text-white',
          medalText: '🥈',
          rankText: '2º Lugar',
          borderClass: 'border-slate-300'
        };
      case 2:
        return {
          orderClass: 'order-3 scale-95',
          heightClass: 'h-28 sm:h-32 bg-gradient-to-t from-orange-200 to-orange-50 border-orange-300',
          badgeClass: 'bg-orange-500 text-white',
          medalText: '🥉',
          rankText: '3º Lugar',
          borderClass: 'border-orange-300'
        };
      default:
        return {
          orderClass: '',
          heightClass: '',
          badgeClass: '',
          medalText: '',
          rankText: '',
          borderClass: ''
        };
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-md border border-orange-100 overflow-hidden" id="ranking_widget">
      {/* Title */}
      <div className="bg-gradient-to-r from-orange-600 to-amber-500 p-5 text-white flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Trophy className="w-6 h-6 text-amber-300 animate-bounce" />
          <div>
            <h2 className="font-bold text-xl tracking-tight">Placar de Desenvolvedores</h2>
            <p className="text-xs text-orange-100">Atualizado em tempo real via Firestore</p>
          </div>
        </div>
        <span className="text-xs font-mono bg-orange-700/50 px-2.5 py-1 rounded-full border border-orange-400/20">
          {scores.length} {scores.length === 1 ? 'participante' : 'participantes'}
        </span>
      </div>

      <div className="p-5 flex flex-col gap-6">
        {/* Error State */}
        {firestoreError && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-xs text-red-800 font-mono">
            <strong>Erro na sincronização de dados:</strong>
            <p className="mt-1">{firestoreError}</p>
          </div>
        )}

        {/* Podium Area (Shown only if we have participants and not searching) */}
        {podium.length > 0 && !search && (
          <div className="pt-4 pb-2" id="podio">
            <h3 className="text-xs font-bold uppercase tracking-wider text-center text-gray-400 mb-6 font-mono">
              ★ O Triângulo de Elite Kodular ★
            </h3>
            
            {/* Realignment to 2nd, 1st, 3rd visually */}
            <div className="flex justify-center items-end gap-3 sm:gap-6 px-1 max-w-lg mx-auto">
              {podium.map((entry, index) => {
                const config = getPodiumConfig(index);
                if (!config) return null;
                
                return (
                  <div
                    key={entry.id}
                    className={`flex flex-col items-center flex-1 transition-all duration-500 hover:-translate-y-1 ${config.orderClass}`}
                  >
                    {/* User Mini Card */}
                    <div className="flex flex-col items-center mb-2 text-center w-full">
                      <div className={`w-11 h-11 sm:w-13 sm:h-13 rounded-full flex items-center justify-center text-xl sm:text-2xl shadow-md border-2 ${config.borderClass} bg-white mb-1`}>
                        {config.medalText}
                      </div>
                      <span className="font-bold text-sm text-gray-800 truncate max-w-full px-1" title={entry.name}>
                        {entry.name}
                      </span>
                      <span className="text-[11px] text-orange-600 font-bold block leading-none">
                        {entry.score}/10 acertos
                      </span>
                      <span className="text-[10px] text-gray-400 font-mono flex items-center justify-center gap-0.5 mt-0.5">
                        <Clock className="w-2.5 h-2.5" /> {formatTime(entry.timeTaken)}
                      </span>
                    </div>

                    {/* Actual Pedestal */}
                    <div className={`w-full rounded-t-xl border-x border-t flex flex-col items-center justify-center shadow-lg cursor-pointer ${config.heightClass}`}
                         onClick={() => setDetailAttempt(entry)}>
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${config.badgeClass} scale-90`}>
                        {config.rankText}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Search Input */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Pesquisar participante por apelido..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 placeholder-gray-400 transition-all font-sans"
          />
        </div>

        {/* Search / Entry Table */}
        <div className="overflow-hidden rounded-xl border border-orange-100 shadow-sm">
          {loading ? (
            <div className="p-8 text-center" id="ranking_loading">
              <div className="inline-block w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-xs text-gray-500 mt-2 font-mono">Carregando placar do Firestore...</p>
            </div>
          ) : filteredScores.length === 0 ? (
            <div className="p-8 text-center text-gray-500 bg-gray-50/50" id="ranking_empty">
              <Award className="w-8 h-8 text-orange-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-gray-700">Placar está limpo!</p>
              <p className="text-xs text-gray-500 mt-1">Nenhum resultado corresponde à busca ou o quiz ainda não foi feito.</p>
            </div>
          ) : (
            <div className="overflow-x-auto max-h-[400px] overflow-y-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-orange-50 text-orange-950 font-semibold border-b border-orange-100">
                    <th className="px-4 py-3 text-center font-mono w-12">Pos</th>
                    <th className="px-4 py-3">Dev / Nickname</th>
                    <th className="px-4 py-3 text-center">Pontos</th>
                    <th className="px-4 py-3 text-center">Tempo</th>
                    <th className="px-4 py-3 text-center">Data</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-orange-50/50">
                  {filteredScores.map((entry, index) => {
                    const isTop3 = index < 3;
                    const bgClass = index === 0 
                      ? 'bg-amber-50/30 font-semibold' 
                      : index === 1 
                      ? 'bg-slate-50/30' 
                      : index === 2 
                      ? 'bg-orange-50/10' 
                      : 'hover:bg-orange-50/10';

                    return (
                      <tr
                        key={entry.id}
                        className={`cursor-pointer transition-colors ${bgClass}`}
                        onClick={() => setDetailAttempt(entry)}
                        title="Ver resumo de acertos do desenvolvedor"
                      >
                        <td className="px-4 py-3.5 text-center font-bold font-mono">
                          {isTop3 ? (
                            <span className="text-base">
                              {index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉'}
                            </span>
                          ) : (
                            <span className="text-gray-500">{index + 1}º</span>
                          )}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="font-semibold text-gray-800">{entry.name}</div>
                        </td>
                        <td className="px-4 py-3.5 text-center">
                          <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold ${
                            entry.score >= 8 
                              ? 'bg-green-100 text-green-800' 
                              : entry.score >= 5 
                              ? 'bg-amber-100 text-amber-800' 
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {entry.score} / 10
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-center font-mono text-gray-600">
                          {formatTime(entry.timeTaken)}
                        </td>
                        <td className="px-4 py-3.5 text-center font-mono text-gray-500">
                          {formatDate(entry.createdAt)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Detail Modal Component */}
      {detailAttempt && (
        <div id="attempt_modal" className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full border border-orange-100 overflow-hidden max-h-[90vh] flex flex-col transition-all duration-300">
            {/* Header */}
            <div className="bg-gradient-to-r from-orange-600 to-amber-500 p-5 text-white flex justify-between items-center shrink-0">
              <div className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-300" />
                <h3 className="font-bold text-base leading-tight">Desempenho de {detailAttempt.name}</h3>
              </div>
              <button
                onClick={() => setDetailAttempt(null)}
                className="text-white hover:text-orange-100 font-bold text-xl p-1 leading-none"
              >
                &times;
              </button>
            </div>

            {/* Content Body */}
            <div className="p-5 overflow-y-auto flex-1 flex flex-col gap-5 text-sm">
              <div className="grid grid-cols-2 gap-4 bg-orange-50/50 p-4 rounded-xl border border-orange-100 shrink-0">
                <div>
                  <span className="text-xs uppercase tracking-wider text-gray-400 font-mono">Pontuação Final</span>
                  <div className="text-2xl font-bold text-orange-700">{detailAttempt.score} de 10 acertos</div>
                  <span className="text-xs text-gray-500 mt-1 block">Aproveitamento de {detailAttempt.score * 10}%</span>
                </div>
                <div>
                  <span className="text-xs uppercase tracking-wider text-gray-400 font-mono">Tempo Gasto</span>
                  <div className="text-2xl font-bold text-slate-800 font-mono">{formatTime(detailAttempt.timeTaken)}</div>
                  <span className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                    <Calendar className="w-3.5 h-3.5 text-orange-400" /> {formatDate(detailAttempt.createdAt)}
                  </span>
                </div>
              </div>

              {/* Informative Note substituting individual answers */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex flex-col gap-2">
                <div className="flex items-center gap-2 text-slate-800 font-semibold text-xs font-mono uppercase tracking-wider">
                  <span className="text-base">🔒</span> Respostas Protegidas
                </div>
                <p className="text-xs text-gray-500 leading-relaxed">
                  Para garantir a honestidade competitiva e evitar fraudes no placar de classificação em tempo real, as alternativas escolhidas por <strong>{detailAttempt.name}</strong> e o gabarito individual não são exibidos publicamente para outros participantes.
                </p>
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 bg-gray-50 border-t border-gray-150 shrink-0 text-center">
              <button
                onClick={() => setDetailAttempt(null)}
                className="px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-sm shadow-md transition-colors w-full"
              >
                Fechar Resumo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
