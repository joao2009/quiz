import React, { useState } from 'react';
import { Eye, HelpCircle, ZoomIn, Info } from 'lucide-react';

interface KodularBlocksProps {
  highlightedQuestionId?: string | null;
  onSelectQuestion?: (id: string) => void;
}

export default function KodularBlocks({ highlightedQuestionId, onSelectQuestion }: KodularBlocksProps) {
  const [activeTab, setActiveTab] = useState<'image' | 'interactive'>('interactive');
  const [hoveredBlock, setHoveredBlock] = useState<string | null>(null);

  // Map of blocks to questions
  const blockHelp = {
    initializeVar: { q: "q7", desc: "Inicialização de varHistorico como lista vazia (Lista)." },
    screenInit: { q: "q1", desc: "Temporizador 'Clock1.Timer Enabled' desativado (Falso) ao carregar." },
    btnIniciar: { q: "q3", desc: "Inicia contagem 'Pedometer1.Start' e altera botões." },
    btnIniciarButtons: { q: "q4", desc: " btnIniciar some (false) e btnParar aparece (true)." },
    walkStep: { q: "q5", desc: "Registra os passos e a distância percorrida no lblDistancia." },
    btnParar: { q: "q6", desc: "Para o pedômetro e chama 'Notifier1' para exibir diálogo com 'Sim'/'Não'." },
    notifierAfter: { q: "q8", desc: "Salva os valores no Tiny_DB1 usando a tag 'bdCorrida'." },
    btnHistorico: { q: "q9", desc: "Muda para a tela de histórico e exibe os registros." },
    listViewElements: { q: "q10", desc: "Preenche o 'List_View1.Elements' com dados do Tiny_DB1." },
    btnVoltar: { q: "q9", desc: "Volta para a tela de corrida." },
  };

  const handleBlockClick = (qId: string) => {
    if (onSelectQuestion) {
      onSelectQuestion(qId);
    }
  };

  const getHighlightClass = (qId: string, baseClass: string) => {
    const isHighlighted = highlightedQuestionId === qId;
    const isHovered = hoveredBlock && blockHelp[hoveredBlock as keyof typeof blockHelp]?.q === qId;
    if (isHighlighted) {
      return `${baseClass} ring-4 ring-amber-500 scale-[1.02] shadow-xl border-amber-600 z-10 transition-all duration-300`;
    }
    if (isHovered) {
      return `${baseClass} ring-2 ring-orange-300 scale-[1.01] transition-all duration-200`;
    }
    return `${baseClass} opacity-90 hover:opacity-100 hover:scale-[1.005] border-transparent`;
  };

  return (
    <div className="bg-white rounded-2xl shadow-md border border-orange-100 overflow-hidden" id="diagrama_blocos">
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-500 to-amber-500 p-4 text-white flex flex-col sm:flex-row justify-between items-center gap-3">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-amber-100 animate-pulse" />
          <div>
            <h2 className="font-bold text-lg leading-tight">Referência de Lógica (Kodular)</h2>
            <p className="text-xs text-orange-50 font-mono">Estude os blocos ou clique neles para responder ao Quiz</p>
          </div>
        </div>

        {/* Tab Controls */}
        <div className="flex bg-orange-600/40 p-1 rounded-lg border border-orange-400/20 text-xs">
          <button
            onClick={() => setActiveTab('interactive')}
            className={`px-3 py-1.5 rounded-md font-medium transition-all ${
              activeTab === 'interactive'
                ? 'bg-white text-orange-700 shadow-sm'
                : 'text-white hover:bg-orange-600/30'
            }`}
          >
            Esquema Vetorial
          </button>
          <button
            onClick={() => setActiveTab('image')}
            className={`px-3 py-1.5 rounded-md font-medium transition-all ${
              activeTab === 'image'
                ? 'bg-white text-orange-700 shadow-sm'
                : 'text-white hover:bg-orange-600/30'
            }`}
          >
            Imagem do Sistema
          </button>
        </div>
      </div>

      {/* Main Content Pane */}
      <div className="p-4 bg-orange-50/30 min-h-[300px]">
        {activeTab === 'image' ? (
          <div className="flex flex-col items-center justify-center p-2 bg-white rounded-xl border border-orange-100 shadow-inner">
            <div className="relative group overflow-hidden rounded-lg border-2 border-orange-100 max-h-[500px] overflow-y-auto">
              {/* Reference local image path uploaded by the user */}
              <img
                src="1000086751.jpg"
                alt="Diagrama de Blocos Kodular"
                className="w-full h-auto object-contain rounded-md"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  // Fallback content in case image cannot load in development runtime
                  const target = e.currentTarget;
                  target.style.display = 'none';
                  const sibling = target.nextElementSibling as HTMLElement;
                  if (sibling) sibling.style.display = 'flex';
                }}
              />
              <div className="hidden flex-col items-center justify-center p-8 text-center bg-orange-50 border border-dashed border-orange-300 rounded-lg">
                <Info className="w-12 h-12 text-orange-400 mb-2" />
                <p className="text-sm font-medium text-orange-700">Visualização de Alta Resolução</p>
                <p className="text-xs text-orange-600/80 mt-1 max-w-sm">
                  Caso o navegador restrinja a imagem local nesta sessão, use a guia 
                  <strong> "Esquema Vetorial" </strong> ao lado para estudar os blocos perfeitamente!
                </p>
              </div>
            </div>
            <p className="text-[11px] text-gray-500 mt-2 font-mono flex items-center gap-1">
              <ZoomIn className="w-3 h-3 text-orange-400" /> Use o painel interativo à esquerda para interagir com as respostas!
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-800 flex items-start gap-2">
              <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold">Dica de Estudo:</span> Passe o mouse ou clique sobre qualquer bloco colorido abaixo para localizar a pergunta correspondente no Quiz à direita. As cores e formatos imitam o ambiente real do Kodular App Inventor!
              </div>
            </div>

            {/* Simulated Blocks Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 font-sans text-xs">
              
              {/* Column 1 */}
              <div className="flex flex-col gap-3">
                {/* Block: global varHistorico */}
                <div
                  className={getHighlightClass("q7", "border-2 rounded-r-xl p-3 border-l-8 bg-blue-50 border-l-orange-500 cursor-pointer shadow-sm")}
                  onMouseEnter={() => setHoveredBlock('initializeVar')}
                  onMouseLeave={() => setHoveredBlock(null)}
                  onClick={() => handleBlockClick("q7")}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className="bg-orange-500 text-white font-bold px-1.5 py-0.5 rounded text-[10px]">VARIÁVEL</span>
                    <strong className="text-gray-700">initialize global varHistorico</strong>
                  </div>
                  <div className="flex items-center gap-1.5 mt-2 ml-4">
                    <span className="text-gray-500">to</span>
                    <span className="bg-blue-600 text-white font-mono px-2 py-1 rounded shadow-sm border border-blue-500">
                      create empty list <small className="text-blue-100">(Lista)</small>
                    </span>
                  </div>
                </div>

                {/* Block: Screen1.Initialize */}
                <div
                  className={getHighlightClass("q1", "border-2 rounded-r-xl p-3 border-l-8 bg-amber-50 border-l-amber-600 cursor-pointer shadow-sm")}
                  onMouseEnter={() => setHoveredBlock('screenInit')}
                  onMouseLeave={() => setHoveredBlock(null)}
                  onClick={() => handleBlockClick("q1")}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span className="bg-amber-600 text-white font-bold px-1.5 py-0.5 rounded text-[10px]">EVENTO</span>
                    <strong className="text-amber-900">when Screen1 .Initialize do</strong>
                  </div>
                  <div className="ml-4 bg-green-50 p-2 rounded border border-green-200 flex items-center gap-1.5">
                    <span className="text-green-800 font-semibold font-mono">set Clock1 .Timer Enabled to</span>
                    <span className="bg-green-600 text-white font-mono px-2 py-0.5 rounded text-[10px]">false</span>
                  </div>
                </div>

                {/* Block: btnIniciar.Click */}
                <div
                  className={getHighlightClass("q3", "border-2 rounded-r-xl p-3 border-l-8 bg-amber-50 border-l-amber-600 cursor-pointer shadow-sm")}
                  onMouseEnter={() => setHoveredBlock('btnIniciar')}
                  onMouseLeave={() => setHoveredBlock(null)}
                  onClick={() => handleBlockClick("q3")}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span className="bg-amber-600 text-white font-bold px-1.5 py-0.5 rounded text-[10px]">EVENTO</span>
                    <strong className="text-amber-900">when btnIniciar .Click do</strong>
                  </div>
                  <div className="ml-4 flex flex-col gap-1 w-full pl-2 border-l-2 border-amber-300">
                    <div className="bg-indigo-50 p-1.5 rounded border border-indigo-200 text-indigo-900 flex items-center gap-1.5">
                      <span className="font-bold text-indigo-700">call</span>
                      <span>Pedometer1 .Start <small className="text-indigo-500">(Inicia Pedômetro)</small></span>
                    </div>

                    <div
                      className="bg-green-50 p-1.5 rounded border border-green-200 text-green-900 flex items-center justify-between font-mono hover:bg-green-100"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleBlockClick("q4");
                      }}
                      onMouseEnter={() => setHoveredBlock('btnIniciarButtons')}
                    >
                      <span>set btnIniciar .Visible to <strong className="text-red-500">false</strong></span>
                      <span className="text-[10px] bg-orange-100 text-orange-800 px-1 rounded">Ver Pergunta 4</span>
                    </div>

                    <div
                      className="bg-green-50 p-1.5 rounded border border-green-200 text-green-900 flex items-center justify-between font-mono hover:bg-green-100"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleBlockClick("q4");
                      }}
                      onMouseEnter={() => setHoveredBlock('btnIniciarButtons')}
                    >
                      <span>set btnParar .Visible to <strong className="text-green-600">true</strong></span>
                      <span className="text-[10px] bg-orange-100 text-orange-800 px-1 rounded">Ver Pergunta 4</span>
                    </div>
                  </div>
                </div>

                {/* Block: Pedometer1.Walk Step */}
                <div
                  className={getHighlightClass("q5", "border-2 rounded-r-xl p-3 border-l-8 bg-amber-50 border-l-amber-600 cursor-pointer shadow-sm")}
                  onMouseEnter={() => setHoveredBlock('walkStep')}
                  onMouseLeave={() => setHoveredBlock(null)}
                  onClick={() => handleBlockClick("q5")}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span className="bg-amber-600 text-white font-bold px-1.5 py-0.5 rounded text-[10px]">EVENTO</span>
                    <strong className="text-amber-950">when Pedometer1 .Walk Step do</strong>
                  </div>
                  <div className="text-[10px] bg-orange-100 text-orange-950 p-1.5 rounded-md mb-2 flex gap-3 ml-2 font-mono">
                    <span><strong>walk Steps:</strong> passos</span>
                    <span><strong>distance:</strong> distância percorrida</span>
                  </div>
                  <div className="ml-4 flex flex-col gap-1.5">
                    <div className="bg-green-50 p-1.5 rounded border border-green-200 text-green-900 font-mono">
                      set lblPassos .Text to <span className="bg-amber-200 px-1 rounded">get walk Steps</span>
                    </div>
                    <div className="bg-green-50 p-1.5 rounded border border-green-200 text-green-900 font-mono">
                      set lblDistancia .Text to <span className="bg-amber-200 px-1.5 rounded">get distance</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Column 2 */}
              <div className="flex flex-col gap-3">
                {/* Block: btnParar.Click */}
                <div
                  className={getHighlightClass("q6", "border-2 rounded-r-xl p-3 border-l-8 bg-amber-50 border-l-amber-600 cursor-pointer shadow-sm")}
                  onMouseEnter={() => setHoveredBlock('btnParar')}
                  onMouseLeave={() => setHoveredBlock(null)}
                  onClick={() => handleBlockClick("q6")}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span className="bg-amber-600 text-white font-bold px-1.5 py-0.5 rounded text-[10px]">EVENTO</span>
                    <strong className="text-amber-900">when btnParar .Click do</strong>
                  </div>
                  <div className="ml-4 flex flex-col gap-1.5">
                    <div className="bg-indigo-50 p-1.5 rounded border border-indigo-200 text-indigo-900 flex items-center gap-1">
                      <span className="font-bold text-indigo-700">call</span>
                      <span>Pedometer1 .Stop</span>
                    </div>
                    <div className="bg-indigo-50 p-2 rounded border border-indigo-200 text-indigo-900">
                      <div className="font-bold text-indigo-700">call Notifier1 .Show Choose Dialog</div>
                      <div className="grid grid-cols-[80px_1fr] gap-1 mt-1 font-mono text-[10px] ml-2">
                        <span className="text-gray-500">message:</span>
                        <span className="bg-fuchsia-100 text-fuchsia-800 px-1 rounded font-sans shrink-0">"Você deseja salvar?"</span>
                        <span className="text-gray-500">title:</span>
                        <span className="bg-fuchsia-100 text-fuchsia-800 px-1 rounded font-sans shrink-0">"Corrida"</span>
                        <span className="text-gray-500">button1Text:</span>
                        <span className="bg-fuchsia-100 text-fuchsia-800 px-1 rounded font-sans shrink-0">"Sim"</span>
                        <span className="text-gray-500">button2Text:</span>
                        <span className="bg-fuchsia-100 text-fuchsia-800 px-1 rounded font-sans shrink-0">"Não"</span>
                        <span className="text-gray-500">cancelable:</span>
                        <span className="bg-green-100 text-green-800 px-1 rounded">false</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Block: Notifier1.After Choosing */}
                <div
                  className={getHighlightClass("q8", "border-2 rounded-r-xl p-3 border-l-8 bg-amber-50 border-l-amber-600 cursor-pointer shadow-sm")}
                  onMouseEnter={() => setHoveredBlock('notifierAfter')}
                  onMouseLeave={() => setHoveredBlock(null)}
                  onClick={() => handleBlockClick("q8")}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className="bg-amber-600 text-white font-bold px-1.5 py-0.5 rounded text-[10px]">EVENTO</span>
                    <strong className="text-amber-900">when Notifier1 .After Choosing do</strong>
                  </div>
                  <div className="text-[10px] bg-orange-100 text-orange-950 px-1.5 py-0.5 rounded-md mb-1.5 inline-block font-mono ml-2">
                    <strong>choice:</strong> opção clicada
                  </div>

                  <div className="ml-3 bg-amber-50/50 p-2.5 rounded border border-orange-200">
                    <div className="flex items-center gap-1 mb-1 font-mono">
                      <span className="text-orange-700 font-bold">if</span>
                      <span>get choice = <strong className="bg-fuchsia-100 text-fuchsia-700 px-1 rounded font-sans">"Sim"</strong></span>
                      <span className="text-orange-700 font-bold">then</span>
                    </div>

                    <div className="flex flex-col gap-1.5 pl-3 border-l-2 border-orange-400">
                      
                      {/* Add items to list */}
                      <div className="bg-indigo-50 p-1 rounded border border-indigo-200 text-[10px]">
                        <span className="font-bold text-indigo-700">add items to list</span>
                        <div className="pl-2 font-mono text-[9px] text-gray-600">
                          <div>list: <span className="bg-amber-200 px-1 rounded">get global varHistorico</span></div>
                          <div className="flex items-center flex-wrap gap-0.5 mt-0.5">item: 
                            <span className="bg-blue-100 text-blue-800 px-1 rounded text-[8px] font-sans">join (data formatada + " - " + lblDistancia.Text)</span>
                          </div>
                        </div>
                      </div>

                      {/* Store TinyDB */}
                      <div className="bg-indigo-50 p-1.5 rounded border border-indigo-150">
                        <span className="text-indigo-800 font-bold">call Tiny_DB1 .Store Value</span>
                        <div className="grid grid-cols-[45px_1fr] gap-1 font-mono text-[9px] ml-2 text-gray-700">
                          <span>tag:</span>
                          <span className="bg-fuchsia-100 font-bold text-fuchsia-800 px-1 rounded shrink-0">"bdCorrida"</span>
                          <span>value:</span>
                          <span className="bg-amber-200 text-amber-900 px-1 rounded shrink-0">get global varHistorico</span>
                        </div>
                      </div>

                      {/* Reset screen elements to original state */}
                      <div className="text-[9px] font-mono text-green-700 bg-green-50 p-1 rounded border border-green-100">
                        set btnIniciar.Visible to true <br />
                        set btnParar.Visible to true <br />
                        set lblPassos.Text to 0 <br />
                        set lblDistancia.Text to 0
                      </div>

                    </div>
                  </div>
                </div>

                {/* Block: btnHistorico.Click */}
                <div
                  className={getHighlightClass("q9", "border-2 rounded-r-xl p-3 border-l-8 bg-amber-50 border-l-amber-600 cursor-pointer shadow-sm")}
                  onMouseEnter={() => setHoveredBlock('btnHistorico')}
                  onMouseLeave={() => setHoveredBlock(null)}
                  onClick={() => handleBlockClick("q9")}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span className="bg-amber-600 text-white font-bold px-1.5 py-0.5 rounded text-[10px]">EVENTO</span>
                    <strong className="text-amber-900">when btnHistorico .Click do</strong>
                  </div>
                  <div className="ml-4 flex flex-col gap-1 w-full pl-2 border-l-2 border-amber-300">
                    <div className="bg-green-50 p-1.5 rounded border border-green-200 text-green-900 font-mono">
                      set telaCorrida .Visible to <strong className="text-red-500">false</strong>
                    </div>
                    <div className="bg-green-50 p-1.5 rounded border border-green-200 text-green-900 font-mono">
                      set TelaHistorico .Visible to <strong className="text-green-600">true</strong>
                    </div>

                    <div
                      className="bg-green-50 p-1.5 rounded border border-green-200 text-green-900 flex justify-between items-center font-mono hover:bg-green-100"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleBlockClick("q10");
                      }}
                      onMouseEnter={() => setHoveredBlock('listViewElements')}
                    >
                      <span>set List_View1 .Elements to...</span>
                      <span className="text-[9px] bg-orange-100 text-orange-800 px-1 rounded">Ver Pergunta 10</span>
                    </div>

                    {/* Recuperar do TinyDB */}
                    <div className="ml-2 bg-indigo-50 p-1 rounded border border-indigo-150 text-[10px] font-mono">
                      <span className="text-indigo-800 font-bold">call Tiny_DB1 .GetValue</span>
                      <div className="pl-2 text-[9px] text-gray-700">
                        tag: <span className="bg-fuchsia-100 text-fuchsia-800 px-1 rounded">"bdCorrida"</span><br />
                        valueIfTagNotThere: <span className="bg-blue-105 text-blue-800 px-1 rounded">create empty list</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Return button and back action */}
                <div className="bg-gray-50 border border-gray-200 rounded-xl p-2.5 flex justify-between items-center text-[11px] gap-2">
                  <div className="font-mono text-gray-600/90 leading-tight">
                    <span className="text-amber-600 font-bold">when btnVoltar.Click:</span> <br />
                    set telaCorrida.Visible to true <br />
                    set TelaHistorico.Visible to false
                  </div>
                  <div className="font-mono text-red-700/90 leading-tight border-l pl-2 border-gray-200">
                    <span className="text-red-600 font-bold">when BackPressed:</span> <br />
                    close application
                  </div>
                </div>

              </div>

            </div>
          </div>
        )}
      </div>

      {/* Footer Info showing matching hover metadata */}
      {hoveredBlock && blockHelp[hoveredBlock as keyof typeof blockHelp] && (
        <div className="bg-amber-100 p-2.5 border-t border-amber-200 text-amber-900 text-xs flex items-center justify-between gap-3 font-medium transition-all animate-shake duration-100">
          <span>🎯 {blockHelp[hoveredBlock as keyof typeof blockHelp].desc}</span>
          <button
            onClick={() => handleBlockClick(blockHelp[hoveredBlock as keyof typeof blockHelp].q)}
            className="bg-amber-600 text-white px-2.5 py-1 rounded text-[10px] hover:bg-amber-700 shrink-0 font-bold uppercase tracking-wider shadow-sm"
          >
            Ir para Pergunta {blockHelp[hoveredBlock as keyof typeof blockHelp].q.replace('q', '')}
          </button>
        </div>
      )}
    </div>
  );
}
