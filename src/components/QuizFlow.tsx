import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  X,
  AlarmClock,
  Download,
  PenLine,
  MoreHorizontal,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Star,
  Share,
  Play,
  Bell,
  MessageSquare,
  Eraser,
  Undo2,
  Redo2,
  Trash2,
  Check,
} from 'lucide-react';
import { INITIAL_SUBJECTS, QUIZ_QUESTIONS } from '../data/fenbiData';
import { QuizQuestion } from '../types/app';
import { StatusBar } from './FenbiIcons';
import { VideoPlayerOverlay } from './CourseSubPages';

interface QuizFlowProps {
  subjectId: string;
  initialShowSheet?: boolean;
  onClose: (answeredCount: number) => void;
  onOpenFeature?: (title: string) => void;
}

type QuizMode = 'answering' | 'report' | 'analysis';
type FontSizeLevel = 'sm' | 'md' | 'lg';

interface StrokePath {
  color: string;
  width: number;
  isEraser: boolean;
  points: { x: number; y: number }[];
}

/** 粉笔原版倾斜图钉图标（未标记线框 / 已标记实心橙色 #FF8800，1:1 还原截图 49 & 56） */
const PushPinIcon: React.FC<{ active: boolean; dark: boolean; size?: 'md' | 'xs' }> = ({
  active,
  dark,
  size = 'md',
}) => {
  if (size === 'xs') {
    return (
      <svg viewBox="0 0 16 16" fill="none" className="w-2.5 h-2.5" aria-hidden="true">
        <path
          d="M9.8 2.2L13.8 6.2L12.6 7.4L11.4 6.7L8.5 9.6L9.1 11.4L8 12.5L5.7 10.2L2.8 13.1L2.2 12.5L5.1 9.6L2.8 7.3L3.9 6.2L5.7 6.8L8.6 3.9L7.9 2.7L9.8 2.2Z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" className="w-[19px] h-[19px]" aria-hidden="true">
      <path
        d="M14.8 3.6L20.4 9.2L18.9 10.7L17.2 9.8L13.1 13.9L14 16.5L12.5 18L9.1 14.6L4.6 19.1L3.6 18.1L8.1 13.6L4.7 10.2L6.2 8.7L8.8 9.6L12.9 5.5L12 3.8L14.8 3.6Z"
        fill={active ? '#FF8800' : 'none'}
        stroke={active ? '#FF8800' : dark ? '#9AA1AE' : '#2C323B'}
        strokeWidth="1.65"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
};

/** 粉笔原版答题卡图标（方框内含双行与右下折角，1:1 还原截图 49） */
const AnswerCardIcon: React.FC<{ className?: string }> = ({ className = 'w-[18px] h-[18px]' }) => (
  <svg viewBox="0 0 22 22" fill="none" className={className} aria-hidden="true">
    <path
      d="M4.5 4.2C4.5 3.54 5.04 3 5.7 3H16.3C16.96 3 17.5 3.54 17.5 4.2V12.2M11.6 18.2H5.7C5.04 18.2 4.5 17.66 4.5 17V4.2"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
    />
    <path d="M8 8.2H14" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
    <path d="M8 12.2H11.5" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
    <path
      d="M14.2 14.5L18.2 18.5"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
    />
  </svg>
);

export const QuizFlow: React.FC<QuizFlowProps> = ({
  subjectId,
  initialShowSheet = false,
  onClose,
  onOpenFeature,
}) => {
  const questions = QUIZ_QUESTIONS[subjectId] || QUIZ_QUESTIONS.politics;
  const subjectName = INITIAL_SUBJECTS.find((s) => s.id === subjectId)?.name || '政治理论';

  // Core flow state: answering -> report -> analysis
  const [mode, setMode] = useState<QuizMode>('answering');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, 'A' | 'B' | 'C' | 'D'>>({});
  const [pinnedIds, setPinnedIds] = useState<number[]>([]);
  const [favoritedIds, setFavoritedIds] = useState<number[]>([]);
  const [eliminatedMap, setEliminatedMap] = useState<Record<number, Record<string, boolean>>>({});
  const [questionTimes, setQuestionTimes] = useState<Record<number, number>>({});

  // UI & Toolbar state
  const [showSheet, setShowSheet] = useState(initialShowSheet);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [fontSize, setFontSize] = useState<FontSizeLevel>('md');
  const [darkMode, setDarkMode] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [submitTimeText, setSubmitTimeText] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Analysis mode state
  const [analysisScope, setAnalysisScope] = useState<'all' | 'wrong'>('all');
  const [analysisIndex, setAnalysisIndex] = useState(0);
  const [analysisExpanded, setAnalysisExpanded] = useState(true);
  const [reportSubjectExpanded, setReportSubjectExpanded] = useState(true);
  const [showVideoPlayer, setShowVideoPlayer] = useState(false);

  // Brush Annotation Mode (52_答题页_笔记标注模式.png)
  const [drawMode, setDrawMode] = useState(false);
  const [drawTool, setDrawTool] = useState<'pen' | 'eraser'>('pen');
  const [strokesByQ, setStrokesByQ] = useState<Record<number, StrokePath[]>>({});
  const [redoByQ, setRedoByQ] = useState<Record<number, StrokePath[]>>({});
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef<boolean>(false);
  const activeStrokeRef = useRef<StrokePath | null>(null);

  // Option selection brief transition & long-press elimination refs
  const autoAdvanceRef = useRef<number | null>(null);
  const longPressRef = useRef<number | null>(null);
  const longPressedFlagRef = useRef<boolean>(false);
  const swipeStartXRef = useRef<number | null>(null);

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 1600);
  };

  // Live timer (pauses once submitted)
  useEffect(() => {
    if (mode !== 'answering') return;
    const timer = window.setInterval(() => {
      setSeconds((s) => s + 1);
      const q = questions[currentIndex];
      if (q) {
        setQuestionTimes((prev) => ({ ...prev, [q.id]: (prev[q.id] || 0) + 1 }));
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [mode, currentIndex, questions]);

  useEffect(() => {
    return () => {
      if (autoAdvanceRef.current) window.clearTimeout(autoAdvanceRef.current);
      if (longPressRef.current) window.clearTimeout(longPressRef.current);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Derived metrics
  const answeredCount = Object.keys(answers).length;
  const correctCount = useMemo(
    () => questions.filter((q) => answers[q.id] === q.correctKey).length,
    [questions, answers]
  );
  const wrongCount = useMemo(
    () => questions.filter((q) => answers[q.id] && answers[q.id] !== q.correctKey).length,
    [questions, answers]
  );
  const unansweredCount = questions.length - answeredCount;
  const accuracyPct = Math.round((correctCount / Math.max(1, questions.length)) * 100);

  // Analysis filtered list
  const analysisQuestions = useMemo(() => {
    if (analysisScope === 'wrong') {
      const list = questions.filter((q) => !answers[q.id] || answers[q.id] !== q.correctKey);
      return list.length > 0 ? list : questions;
    }
    return questions;
  }, [analysisScope, questions, answers]);

  const activeQuestion: QuizQuestion =
    mode === 'analysis'
      ? analysisQuestions[Math.min(analysisIndex, analysisQuestions.length - 1)] || questions[0]
      : questions[currentIndex] || questions[0];

  // Silent keyboard Left/Right navigation (matches horizontal swipe without adding non-existent UI)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (drawMode || showSheet || showSubmitConfirm || showVideoPlayer || mode === 'report') return;
      if (e.key === 'ArrowRight') {
        if (mode === 'answering') {
          if (currentIndex < questions.length - 1) setCurrentIndex((i) => i + 1);
          else setShowSheet(true);
        } else if (mode === 'analysis') {
          setAnalysisIndex((i) => Math.min(analysisQuestions.length - 1, i + 1));
        }
      } else if (e.key === 'ArrowLeft') {
        if (mode === 'answering') {
          setCurrentIndex((i) => Math.max(0, i - 1));
        } else if (mode === 'analysis') {
          setAnalysisIndex((i) => Math.max(0, i - 1));
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [drawMode, showSheet, showSubmitConfirm, showVideoPlayer, mode, currentIndex, questions.length, analysisQuestions.length]);

  // Redraw brush annotation canvas when question or strokes change
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;
    const rect = parent.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, rect.width, rect.height);

    const strokes = strokesByQ[activeQuestion.id] || [];
    for (const s of strokes) {
      if (s.points.length < 2) continue;
      ctx.save();
      ctx.globalCompositeOperation = s.isEraser ? 'destination-out' : 'source-over';
      ctx.strokeStyle = s.color;
      ctx.lineWidth = s.width;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(s.points[0].x, s.points[0].y);
      for (let i = 1; i < s.points.length; i++) {
        ctx.lineTo(s.points[i].x, s.points[i].y);
      }
      ctx.stroke();
      ctx.restore();
    }
  }, [activeQuestion.id, strokesByQ, drawMode, mode]);

  const formatTimer = (sec: number) => {
    const mm = String(Math.floor(sec / 60)).padStart(2, '0');
    const ss = String(sec % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  };

  const formatDurationLabel = (sec: number) => {
    if (sec < 60) return `${Math.max(1, sec)}秒`;
    const mins = Math.max(1, Math.round(sec / 60));
    return `${mins}分钟`;
  };

  const formatSubmitTimestamp = () => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    return `${y}.${m}.${d} ${hh}:${mm}`;
  };

  const finalizeSubmit = () => {
    setShowSheet(false);
    setShowSubmitConfirm(false);
    setShowMoreMenu(false);
    setDrawMode(false);
    setSubmitTimeText(formatSubmitTimestamp());
    setMode('report');
  };

  const handleRequestSubmit = () => {
    setShowSheet(false);
    if (answeredCount < questions.length) {
      setShowSubmitConfirm(true);
    } else {
      finalizeSubmit();
    }
  };

  const togglePin = (qId: number) => {
    const already = pinnedIds.includes(qId);
    setPinnedIds((prev) => (already ? prev.filter((id) => id !== qId) : [...prev, qId]));
    triggerToast(already ? '已取消标记' : '已标记本题');
  };

  const toggleFavorite = (qId: number) => {
    const already = favoritedIds.includes(qId);
    setFavoritedIds((prev) => (already ? prev.filter((id) => id !== qId) : [...prev, qId]));
    triggerToast(already ? '已取消收藏' : '已收藏本题');
  };

  const toggleEliminate = (qId: number, optKey: string) => {
    setEliminatedMap((prev) => ({
      ...prev,
      [qId]: {
        ...(prev[qId] || {}),
        [optKey]: !prev[qId]?.[optKey],
      },
    }));
  };

  // Real Fenbi App rule: clicking an option records answer silently (no right/wrong shown) and auto-advances
  const handleSelectOption = (optKey: 'A' | 'B' | 'C' | 'D') => {
    if (mode !== 'answering' || drawMode) return;
    const qId = activeQuestion.id;

    // Clear elimination if user selects it
    if (eliminatedMap[qId]?.[optKey]) {
      toggleEliminate(qId, optKey);
    }

    setAnswers((prev) => ({ ...prev, [qId]: optKey }));

    if (autoAdvanceRef.current) window.clearTimeout(autoAdvanceRef.current);
    autoAdvanceRef.current = window.setTimeout(() => {
      if (currentIndex < questions.length - 1) {
        setCurrentIndex((idx) => Math.min(questions.length - 1, idx + 1));
      } else {
        setShowSheet(true);
      }
      autoAdvanceRef.current = null;
    }, 220);
  };

  // Canvas pointer handlers for Brush Annotation Mode (52)
  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const handleCanvasDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawMode) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const pt = getCanvasPoint(e);
    const stroke: StrokePath = {
      color: darkMode ? '#60A5FA' : '#2F7BFF',
      width: drawTool === 'eraser' ? 16 : 2.6,
      isEraser: drawTool === 'eraser',
      points: [pt, { x: pt.x + 0.5, y: pt.y + 0.5 }],
    };
    activeStrokeRef.current = stroke;
    setStrokesByQ((prev) => ({
      ...prev,
      [activeQuestion.id]: [...(prev[activeQuestion.id] || []), stroke],
    }));
    setRedoByQ((prev) => ({ ...prev, [activeQuestion.id]: [] }));
  };

  const handleCanvasMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawMode || !drawingRef.current || !activeStrokeRef.current) return;
    const pt = getCanvasPoint(e);
    activeStrokeRef.current = {
      ...activeStrokeRef.current,
      points: [...activeStrokeRef.current.points, pt],
    };
    const updated = activeStrokeRef.current;
    setStrokesByQ((prev) => {
      const list = prev[activeQuestion.id] || [];
      if (list.length === 0) return prev;
      return {
        ...prev,
        [activeQuestion.id]: [...list.slice(0, -1), updated],
      };
    });
  };

  const handleCanvasUp = () => {
    drawingRef.current = false;
    activeStrokeRef.current = null;
  };

  const handleUndoStroke = () => {
    const list = strokesByQ[activeQuestion.id] || [];
    if (list.length === 0) return;
    const popped = list[list.length - 1];
    setStrokesByQ((prev) => ({ ...prev, [activeQuestion.id]: list.slice(0, -1) }));
    setRedoByQ((prev) => ({
      ...prev,
      [activeQuestion.id]: [...(prev[activeQuestion.id] || []), popped],
    }));
  };

  const handleRedoStroke = () => {
    const stack = redoByQ[activeQuestion.id] || [];
    if (stack.length === 0) return;
    const restored = stack[stack.length - 1];
    setRedoByQ((prev) => ({ ...prev, [activeQuestion.id]: stack.slice(0, -1) }));
    setStrokesByQ((prev) => ({
      ...prev,
      [activeQuestion.id]: [...(prev[activeQuestion.id] || []), restored],
    }));
  };

  const handleClearStrokes = () => {
    setStrokesByQ((prev) => ({ ...prev, [activeQuestion.id]: [] }));
    setRedoByQ((prev) => ({ ...prev, [activeQuestion.id]: [] }));
    triggerToast('已清空本题涂鸦标注');
  };

  // Horizontal swipe navigation between questions
  const handleBodyPointerDown = (e: React.PointerEvent) => {
    if (drawMode) return;
    swipeStartXRef.current = e.clientX;
  };

  const handleBodyPointerUp = (e: React.PointerEvent) => {
    if (drawMode || swipeStartXRef.current === null) return;
    const deltaX = e.clientX - swipeStartXRef.current;
    swipeStartXRef.current = null;
    if (Math.abs(deltaX) < 55) return;

    if (mode === 'answering') {
      if (deltaX < 0) {
        if (currentIndex < questions.length - 1) setCurrentIndex((i) => i + 1);
        else setShowSheet(true);
      } else if (deltaX > 0 && currentIndex > 0) {
        setCurrentIndex((i) => i - 1);
      }
    } else if (mode === 'analysis') {
      if (deltaX < 0 && analysisIndex < analysisQuestions.length - 1) {
        setAnalysisIndex((i) => i + 1);
      } else if (deltaX > 0 && analysisIndex > 0) {
        setAnalysisIndex((i) => i - 1);
      }
    }
  };

  // Font size scale tokens
  const stemTextClass =
    fontSize === 'sm'
      ? 'text-[14.5px] leading-[1.72]'
      : fontSize === 'lg'
      ? 'text-[18.5px] leading-[1.78]'
      : 'text-[16.5px] leading-[1.76]';
  const optionTextClass =
    fontSize === 'sm'
      ? 'text-[14px]'
      : fontSize === 'lg'
      ? 'text-[17.5px]'
      : 'text-[15.5px]';

  // Open analysis view from report
  const openAnalysis = (scope: 'all' | 'wrong', jumpQuestionId?: number) => {
    const targetList =
      scope === 'wrong'
        ? questions.filter((q) => !answers[q.id] || answers[q.id] !== q.correctKey)
        : questions;
    if (scope === 'wrong' && targetList.length === 0) {
      triggerToast('本次练习全部答对，暂无错题');
      return;
    }
    setAnalysisScope(scope);
    if (jumpQuestionId !== undefined) {
      const foundIdx = targetList.findIndex((q) => q.id === jumpQuestionId);
      setAnalysisIndex(foundIdx >= 0 ? foundIdx : 0);
    } else {
      setAnalysisIndex(0);
    }
    setAnalysisExpanded(true);
    setMode('analysis');
  };

  // =========================================================================
  // VIEW 2: PRACTICE REPORT (1:1 还原 59_练习报告_答对答错未答统计.png & 62_练习报告_完整答题卡与AI建议.png)
  // =========================================================================
  if (mode === 'report') {
    // Semi-circle arc gauge math (radius = 86, circumference half = PI * 86 ≈ 270.18)
    const arcRadius = 86;
    const arcLen = Math.PI * arcRadius;
    const ratio = correctCount / Math.max(1, questions.length);
    const dashOffset = arcLen * (1 - ratio);
    // Position of Fb knob along the 180-degree semi-circle (left=PI to right=0)
    const theta = Math.PI * (1 - ratio);
    const knobX = 110 + arcRadius * Math.cos(theta);
    const knobY = 104 - arcRadius * Math.sin(theta);

    return (
      <div
        className={`relative flex flex-col h-full select-none ${
          darkMode ? 'bg-[#14171D] text-[#E4E7ED]' : 'bg-[#F5F7FA] text-[#1E222B]'
        }`}
      >
        {/* Top Sky-Blue Ambient Gradient */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 top-0 h-[220px] ${
            darkMode
              ? 'bg-gradient-to-b from-[#1D2D4C] via-[#172033] to-[#14171D]'
              : 'bg-gradient-to-b from-[#C7E0FF] via-[#E8F3FF] to-[#F5F7FA]'
          }`}
        />

        <div className="relative z-10 shrink-0">
          <StatusBar time="8:58" dark={darkMode} />
          <div className="h-[44px] px-3 flex items-center justify-between">
            <button
              type="button"
              onClick={() => onClose(answeredCount)}
              aria-label="返回练习"
              className="w-9 h-9 flex items-center justify-center cursor-pointer"
            >
              <ChevronLeft className="w-[22px] h-[22px]" strokeWidth={1.9} />
            </button>
            <h2 className="text-[17px] font-bold tracking-tight">练习报告</h2>
            <button
              type="button"
              onClick={() => triggerToast('练习报告海报已保存至相册')}
              aria-label="分享报告"
              className="w-9 h-9 flex items-center justify-center cursor-pointer"
            >
              <Share className="w-[18px] h-[18px]" strokeWidth={1.85} />
            </button>
          </div>
        </div>

        {/* Scrollable Report Body */}
        <div className="relative z-10 flex-1 overflow-y-auto px-3.5 pt-2 pb-24 space-y-3 no-scrollbar">
          {/* Card 1: Semi-Circle Gauge Score Card */}
          <div
            className={`relative rounded-[18px] px-4 pt-5 pb-4 shadow-[0_4px_18px_rgba(30,90,220,0.05)] ${
              darkMode ? 'bg-[#1E222A]' : 'bg-white'
            }`}
          >
            <span className="absolute top-3.5 right-3.5 px-2.5 py-0.5 rounded-[6px] bg-[#3B7BFF] text-white text-[11px] font-medium tabular-nums">
              难度5.0
            </span>

            {/* Semi-circular SVG Arc Gauge */}
            <div className="relative flex flex-col items-center pt-1">
              <svg viewBox="0 0 220 122" className="w-[220px] h-[122px] overflow-visible">
                <defs>
                  <linearGradient id="reportArcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#4F92FF" />
                    <stop offset="100%" stopColor="#2667FF" />
                  </linearGradient>
                </defs>
                {/* Background Track */}
                <path
                  d="M 24 104 A 86 86 0 0 1 196 104"
                  fill="none"
                  stroke={darkMode ? '#2C3240' : '#E9EEF9'}
                  strokeWidth="10"
                  strokeLinecap="round"
                />
                {/* Active Blue Progress Arc */}
                <path
                  d="M 24 104 A 86 86 0 0 1 196 104"
                  fill="none"
                  stroke="url(#reportArcGrad)"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={arcLen}
                  strokeDashoffset={dashOffset}
                />
                {/* Fb Floating Emblem on Gauge Tip */}
                <g transform={`translate(${knobX}, ${knobY})`}>
                  <circle
                    cx="0"
                    cy="0"
                    r="13"
                    fill="#387BFF"
                    stroke="#FFFFFF"
                    strokeWidth="2.5"
                  />
                  <text
                    x="0"
                    y="4"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="10.5"
                    fontWeight="800"
                    fontFamily="sans-serif"
                  >
                    Fb
                  </text>
                </g>
              </svg>

              {/* Centered Score Readout inside Gauge */}
              <div className="-mt-[78px] text-center">
                <div className="text-[12.5px] text-[#8E95A2]">答对</div>
                <div className="mt-0.5 text-[36px] font-extrabold leading-none tabular-nums">
                  {correctCount}
                </div>
                <div className="mt-1 text-[13px] text-[#9AA1AE] tabular-nums">
                  /{questions.length}
                </div>
              </div>
            </div>

            {/* Metadata Rows */}
            <div className="mt-5 pt-3 border-t border-slate-100/70 dark:border-slate-800 space-y-2 text-[12.5px]">
              <div className="flex items-center justify-between">
                <span className="text-[#8E95A2] inline-flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded-[3px] bg-[#DCE2EC] text-[#7D8594] text-[9px] flex items-center justify-center font-bold">
                    ≡
                  </span>
                  <span>练习类型：</span>
                </span>
                <span className={darkMode ? 'text-[#CBD2DE]' : 'text-[#5A6270]'}>
                  专项智能练习（{subjectName}）
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#8E95A2] inline-flex items-center gap-1.5">
                  <AlarmClock className="w-3.5 h-3.5 text-[#B4BCC9]" />
                  <span>交卷时间：</span>
                </span>
                <span className={`tabular-nums ${darkMode ? 'text-[#CBD2DE]' : 'text-[#5A6270]'}`}>
                  {submitTimeText || formatSubmitTimestamp()}
                </span>
              </div>
            </div>
          </div>

          {/* Card 2: 考试情况 (5-Column Stats Strip + Collapsible Subject Breakdown) */}
          <div
            className={`relative rounded-[18px] p-4 shadow-[0_4px_18px_rgba(30,90,220,0.04)] overflow-hidden ${
              darkMode ? 'bg-[#1E222A]' : 'bg-white'
            }`}
          >
            {/* Decorative Top-Right 3D Blue Fb Sheet Accent */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-2 right-3 opacity-85"
            >
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#9EC5FF] to-[#5694FF] rotate-12 flex items-center justify-center shadow-sm">
                <span className="text-white text-[11px] font-black -rotate-12">Fb</span>
              </div>
            </div>

            <div className="flex items-center gap-2 mb-3.5">
              <span className="w-5 h-5 rounded-md bg-[#2F7BFF] text-white flex items-center justify-center text-[11px] font-bold">
                ✦
              </span>
              <h3 className="text-[16px] font-bold">考试情况</h3>
            </div>

            {/* 5-Column Stat Strip */}
            <div
              className={`rounded-xl py-3 px-2 grid grid-cols-5 text-center divide-x ${
                darkMode
                  ? 'bg-[#262B35] divide-[#343A46]'
                  : 'bg-[#F7F9FC] divide-[#ECEFF5]'
              }`}
            >
              <div>
                <div className="text-[11.5px] text-[#8E95A2]">一共</div>
                <div className="mt-1 text-[13.5px] font-semibold text-[#2F7BFF] tabular-nums">
                  {questions.length}
                  <span className="text-[11px] font-normal ml-0.5">题</span>
                </div>
              </div>
              <div>
                <div className="text-[11.5px] text-[#8E95A2]">答对</div>
                <div className="mt-1 text-[13.5px] font-semibold text-[#12B981] tabular-nums">
                  {correctCount}
                  <span className="text-[11px] font-normal ml-0.5">题</span>
                </div>
              </div>
              <div>
                <div className="text-[11.5px] text-[#8E95A2]">答错</div>
                <div className="mt-1 text-[13.5px] font-semibold text-[#FA4D4F] tabular-nums">
                  {wrongCount}
                  <span className="text-[11px] font-normal ml-0.5">题</span>
                </div>
              </div>
              <div>
                <div className="text-[11.5px] text-[#8E95A2]">未答</div>
                <div className="mt-1 text-[13.5px] font-semibold text-[#FA4D4F] tabular-nums">
                  {unansweredCount}
                  <span className="text-[11px] font-normal ml-0.5">题</span>
                </div>
              </div>
              <div>
                <div className="text-[11.5px] text-[#8E95A2]">总用时</div>
                <div className="mt-1 text-[13.5px] font-semibold text-[#2F7BFF] tabular-nums">
                  {formatDurationLabel(seconds)}
                </div>
              </div>
            </div>

            {/* Subject Row */}
            <button
              type="button"
              onClick={() => setReportSubjectExpanded((v) => !v)}
              className="mt-4 w-full text-left flex items-start gap-2.5 cursor-pointer"
            >
              <span className="mt-0.5 w-5 h-5 rounded-full bg-[#3A7AFE] text-white flex items-center justify-center shrink-0">
                {reportSubjectExpanded ? (
                  <ChevronDown className="w-3.5 h-3.5" strokeWidth={2.4} />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5" strokeWidth={2.4} />
                )}
              </span>
              <div className="min-w-0">
                <div className="text-[15px] font-bold">{subjectName}</div>
                {reportSubjectExpanded && (
                  <div className="mt-1 text-[12.5px] text-[#8E95A2] tabular-nums">
                    共{questions.length}题，答对{correctCount}题，正确率{accuracyPct}%，用时
                    {formatDurationLabel(seconds)}
                  </div>
                )}
              </div>
            </button>
          </div>

          {/* Card 3: 答题卡 (Red Wrong / Green Correct / Gray Unanswered + Orange Pin Badge) */}
          <div
            className={`rounded-[18px] p-4 shadow-[0_4px_18px_rgba(30,90,220,0.04)] ${
              darkMode ? 'bg-[#1E222A]' : 'bg-white'
            }`}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-[6px] bg-[#FF951A] text-white flex items-center justify-center">
                  <Check className="w-3.5 h-3.5" strokeWidth={3} />
                </span>
                <h3 className="text-[16px] font-bold">答题卡</h3>
              </div>

              <div className="flex items-center gap-3 text-[11.5px] text-[#8E95A2]">
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-[#E8ECF2]" />
                  未答
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-[#12B981]" />
                  答对
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-[#FA4D4F]" />
                  答错
                </span>
              </div>
            </div>

            <div className="grid grid-cols-6 gap-y-3.5 gap-x-2">
              {questions.map((q, idx) => {
                const ans = answers[q.id];
                const isRight = ans === q.correctKey;
                const isPinned = pinnedIds.includes(q.id);
                let circleStyle = darkMode
                  ? 'bg-[#2A2F3A] text-[#9AA1AE]'
                  : 'bg-[#F4F6FA] text-[#8E95A2]';
                if (ans) {
                  circleStyle = isRight
                    ? 'bg-[#12B981] text-white'
                    : 'bg-[#FA4D4F] text-white';
                }

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => openAnalysis('all', q.id)}
                    className={`relative w-9 h-9 mx-auto rounded-full text-[13.5px] font-semibold tabular-nums flex items-center justify-center cursor-pointer active:scale-95 transition-transform ${circleStyle}`}
                  >
                    {idx + 1}
                    {isPinned && (
                      <span className="absolute -top-1 -right-1 w-[16px] h-[16px] rounded-full bg-[#FF8800] border-[1.5px] border-white flex items-center justify-center shadow-xs">
                        <PushPinIcon active dark={false} size="xs" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Card 4: AI学习建议 (1:1 还原 62_练习报告_完整答题卡与AI建议.png) */}
          <div className="relative rounded-[18px] overflow-hidden bg-gradient-to-br from-[#EAEFFF] via-[#F2F3FF] to-[#E6E3FF] border border-[#DCE2FF] shadow-[0_6px_20px_rgba(68,60,180,0.08)]">
            <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-br-[18px] bg-gradient-to-r from-[#1A2072] via-[#2B2D8F] to-[#4345B8] text-white text-[14px] font-bold">
              <span>AI学习建议</span>
            </div>

            <div className="px-4 pt-3 pb-4">
              <p className="text-[13.5px] leading-[1.68] text-[#282D3B]">
                考前时间宝贵，建议锚定薄弱项做题提分效率更高，AI刷题班可以根据你的能力变化为你定制学习方案
              </p>

              <button
                type="button"
                onClick={() => {
                  if (onOpenFeature) {
                    onClose(answeredCount);
                    onOpenFeature('AI刷题班');
                  } else {
                    triggerToast('已为您匹配专属 AI 刷题班提分方案');
                  }
                }}
                className="mt-4 w-full h-[44px] rounded-full bg-gradient-to-r from-[#2E1E7E] via-[#402D9C] to-[#23195C] text-white text-[15px] font-semibold shadow-[0_6px_18px_rgba(46,30,126,0.3)] cursor-pointer active:scale-[0.985] transition-transform"
              >
                了解AI刷题班定制化刷题
              </button>
            </div>
          </div>
        </div>

        {/* Fixed Bottom Dual Action Buttons (全部解析 / 错题解析) */}
        <div
          className={`relative z-20 shrink-0 px-4 pt-2.5 pb-6 border-t grid grid-cols-2 gap-3 ${
            darkMode ? 'bg-[#1E222A] border-[#2C3240]' : 'bg-white border-[#F0F2F5]'
          }`}
        >
          <button
            type="button"
            onClick={() => openAnalysis('all')}
            className={`h-[44px] rounded-full text-[15px] font-semibold cursor-pointer active:scale-[0.98] transition-transform ${
              darkMode
                ? 'bg-[#25324E] text-[#60A5FA]'
                : 'bg-[#EAF1FF] text-[#2F7BFF]'
            }`}
          >
            全部解析
          </button>
          <button
            type="button"
            onClick={() => openAnalysis('wrong')}
            className="h-[44px] rounded-full bg-gradient-to-r from-[#3B82FF] to-[#296BFF] text-white text-[15px] font-semibold shadow-[0_4px_14px_rgba(47,123,255,0.28)] cursor-pointer active:scale-[0.98] transition-transform"
          >
            错题解析
          </button>
        </div>

        {toastMsg && (
          <div className="pointer-events-none absolute inset-x-0 bottom-24 z-40 flex justify-center px-6">
            <div className="px-4 py-2 rounded-full bg-slate-900/88 text-white text-[12.5px]">
              {toastMsg}
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // VIEW 1 & VIEW 3: ANSWERING MODE (49–58) & POST-SUBMIT ANALYSIS MODE (60–61)
  // =========================================================================
  const isAnalysis = mode === 'analysis';
  const currentUserAns = answers[activeQuestion.id];
  const isCurrentPinned = pinnedIds.includes(activeQuestion.id);
  const isCurrentFav = favoritedIds.includes(activeQuestion.id);
  const isCurrentCorrect = currentUserAns === activeQuestion.correctKey;
  const activePos = isAnalysis ? analysisIndex : currentIndex;
  const activeTotal = isAnalysis ? analysisQuestions.length : questions.length;

  // Deterministic "易错项" (trap option) different from correctKey
  const trapOptionKey =
    (['C', 'A', 'B', 'D'] as const).find((k) => k !== activeQuestion.correctKey) || 'C';
  const perQuestionSec = Math.max(12, questionTimes[activeQuestion.id] || 28);

  const pageBg = darkMode ? 'bg-[#1A1C20] text-[#B8BFC9]' : 'bg-white text-[#1E222B]';
  const subBarBg = darkMode
    ? 'bg-[#1A1C20] border-[#282C34] text-[#7D8594]'
    : 'bg-white border-[#F2F4F8] text-[#8E95A2]';

  return (
    <div className={`relative flex flex-col h-full select-none ${pageBg}`}>
      <StatusBar time={isAnalysis ? '8:58' : '8:45'} dark={darkMode || drawMode} />

      {/* Top Toolbar: Normal vs Brush Annotation Mode (52_答题页_笔记标注模式.png) */}
      {drawMode ? (
        <div className="relative z-30 bg-[#2C323D] text-white h-[48px] px-4 rounded-b-[14px] flex items-center justify-between shadow-md shrink-0">
          <button
            type="button"
            onClick={() => setDrawMode(false)}
            aria-label="退出标注"
            className="w-8 h-8 flex items-center justify-center cursor-pointer"
          >
            <X className="w-[20px] h-[20px]" strokeWidth={2} />
          </button>

          <button
            type="button"
            onClick={() => setDrawTool('pen')}
            aria-label="画笔"
            className={`w-9 h-9 rounded-lg flex flex-col items-center justify-center cursor-pointer ${
              drawTool === 'pen' ? 'text-[#4C8DFF]' : 'text-white/75'
            }`}
          >
            <PenLine className="w-[19px] h-[19px]" strokeWidth={2} />
            {drawTool === 'pen' && <span className="mt-0.5 w-3.5 h-[2px] rounded-full bg-[#4C8DFF]" />}
          </button>

          <button
            type="button"
            onClick={() => setDrawTool('eraser')}
            aria-label="橡皮擦"
            className={`w-9 h-9 rounded-lg flex flex-col items-center justify-center cursor-pointer ${
              drawTool === 'eraser' ? 'text-[#4C8DFF]' : 'text-white/75'
            }`}
          >
            <Eraser className="w-[19px] h-[19px]" strokeWidth={1.9} />
            {drawTool === 'eraser' && (
              <span className="mt-0.5 w-3.5 h-[2px] rounded-full bg-[#4C8DFF]" />
            )}
          </button>

          <button
            type="button"
            onClick={handleUndoStroke}
            aria-label="撤销"
            className={`w-8 h-8 flex items-center justify-center cursor-pointer ${
              (strokesByQ[activeQuestion.id]?.length || 0) > 0
                ? 'text-white'
                : 'text-white/35'
            }`}
          >
            <Undo2 className="w-[18px] h-[18px]" strokeWidth={1.9} />
          </button>

          <button
            type="button"
            onClick={handleRedoStroke}
            aria-label="重做"
            className={`w-8 h-8 flex items-center justify-center cursor-pointer ${
              (redoByQ[activeQuestion.id]?.length || 0) > 0 ? 'text-white' : 'text-white/35'
            }`}
          >
            <Redo2 className="w-[18px] h-[18px]" strokeWidth={1.9} />
          </button>

          <button
            type="button"
            onClick={handleClearStrokes}
            aria-label="清空涂鸦"
            className="w-8 h-8 flex items-center justify-center text-white/80 hover:text-white cursor-pointer"
          >
            <Trash2 className="w-[18px] h-[18px]" strokeWidth={1.9} />
          </button>
        </div>
      ) : (
        <div
          className={`relative z-30 h-[44px] px-3 flex items-center justify-between shrink-0 ${
            darkMode ? 'bg-[#1A1C20] text-[#9AA1AE]' : 'bg-white text-[#2C323B]'
          }`}
        >
          {/* Left: Back/Close + Timer (Answering) OR Back to Report (Analysis) */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                if (isAnalysis) {
                  setMode('report');
                } else {
                  onClose(answeredCount);
                }
              }}
              aria-label={isAnalysis ? '返回练习报告' : '退出答题'}
              className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
            >
              {isAnalysis ? (
                <ChevronLeft className="w-[22px] h-[22px]" strokeWidth={1.9} />
              ) : (
                <X className="w-[20px] h-[20px]" strokeWidth={1.85} />
              )}
            </button>

            {!isAnalysis && (
              <div className="flex items-center gap-1.5 text-[13.5px] font-medium tabular-nums">
                <AlarmClock className="w-[16px] h-[16px]" strokeWidth={1.85} />
                <span>{formatTimer(seconds)}</span>
              </div>
            )}
          </div>

          {/* Right Action Icons (Exact 5-icon layout matching 49/56 & 60) */}
          <div className="flex items-center gap-1.5">
            {!isAnalysis && (
              <button
                type="button"
                onClick={() => togglePin(activeQuestion.id)}
                aria-label={isCurrentPinned ? '取消标记' : '标记本题'}
                className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
              >
                <PushPinIcon active={isCurrentPinned} dark={darkMode} />
              </button>
            )}

            <button
              type="button"
              onClick={() => triggerToast('本组题目已缓存至离线题库')}
              aria-label="下载题目"
              className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
            >
              <Download className="w-[18px] h-[18px]" strokeWidth={1.75} />
            </button>

            <button
              type="button"
              onClick={() => {
                setShowMoreMenu(false);
                setDrawMode(true);
              }}
              aria-label="涂鸦笔记标注"
              className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
            >
              <PenLine className="w-[18px] h-[18px]" strokeWidth={1.75} />
            </button>

            <button
              type="button"
              onClick={() => {
                setShowMoreMenu(false);
                setShowSheet(true);
              }}
              aria-label="答题卡"
              className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
            >
              <AnswerCardIcon />
            </button>

            {isAnalysis && (
              <button
                type="button"
                onClick={() => toggleFavorite(activeQuestion.id)}
                aria-label="收藏本题"
                className={`w-8 h-8 rounded-full flex items-center justify-center cursor-pointer ${
                  isCurrentFav ? 'text-[#FFB300]' : ''
                }`}
              >
                <Star
                  className={`w-[18px] h-[18px] ${isCurrentFav ? 'fill-current' : ''}`}
                  strokeWidth={1.75}
                />
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowMoreMenu((v) => !v)}
              aria-label="更多设置"
              className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
            >
              <MoreHorizontal className="w-[19px] h-[19px]" strokeWidth={1.9} />
            </button>
          </div>
        </div>
      )}

      {/* Sub-header Bar: Subject & Progress */}
      <div
        className={`relative z-20 px-4 py-2 border-b flex items-center justify-between text-[12.5px] shrink-0 ${subBarBg}`}
      >
        <span>专项智能练习（{subjectName}）</span>
        <span className="inline-flex items-center gap-1 tabular-nums">
          {isAnalysis && (
            <span
              className={`w-4 h-4 rounded-full inline-flex items-center justify-center text-[10px] font-bold ${
                isCurrentCorrect
                  ? 'bg-[#E5F9F1] text-[#12B981]'
                  : 'bg-[#FFECEC] text-[#FA4D4F]'
              }`}
            >
              {isCurrentCorrect ? '✓' : '×'}
            </span>
          )}
          <strong
            className={`text-[14.5px] font-semibold ${
              isAnalysis
                ? isCurrentCorrect
                  ? 'text-[#12B981]'
                  : 'text-[#FA4D4F]'
                : darkMode
                ? 'text-[#D6DCE6]'
                : 'text-[#1E222B]'
            }`}
          >
            {activePos + 1}
          </strong>
          <span>/{activeTotal}</span>
        </span>
      </div>

      {/* Main Scrollable Question & (in Analysis mode) Judge/Video/Text Cards */}
      <div
        onPointerDown={handleBodyPointerDown}
        onPointerUp={handleBodyPointerUp}
        className={`relative flex-1 overflow-y-auto no-scrollbar ${
          isAnalysis
            ? darkMode
              ? 'bg-[#14171D] pb-8'
              : 'bg-[#F5F7FA] pb-8'
            : darkMode
            ? 'bg-[#1A1C20] pb-8'
            : 'bg-white pb-8'
        }`}
      >
        {/* Question Card Section */}
        <div
          className={`relative px-4 pt-4 pb-6 ${
            isAnalysis
              ? darkMode
                ? 'bg-[#1A1C20] rounded-b-[18px]'
                : 'bg-white rounded-b-[18px]'
              : ''
          }`}
        >
          {/* Single-choice Tag */}
          <span
            className={`inline-block px-2 py-0.5 rounded-[5px] text-[12px] font-medium mb-3 ${
              darkMode ? 'bg-[#1F2C45] text-[#5B95FF]' : 'bg-[#EAF2FF] text-[#3A7AFE]'
            }`}
          >
            {activeQuestion.type}
          </span>

          {/* Question Stem + Statements */}
          <div className={`${stemTextClass} ${darkMode ? 'text-[#B8BFC9]' : 'text-[#1E222B]'}`}>
            <p>{activeQuestion.stem}</p>
            {activeQuestion.statements && (
              <div className="mt-2 space-y-1">
                {activeQuestion.statements.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
            )}
          </div>

          {/* Options A / B / C / D */}
          <div className="mt-6 space-y-4">
            {activeQuestion.options.map((opt) => {
              const isSelected = currentUserAns === opt.key;
              const isCorrectOpt = opt.key === activeQuestion.correctKey;
              const isEliminated = !!eliminatedMap[activeQuestion.id]?.[opt.key];

              let circleClass = darkMode
                ? 'border-[#343944] text-[#8E95A2] bg-transparent'
                : 'border-[#E6E9F0] text-[#7D8594] bg-white';
              let textClass = darkMode ? 'text-[#B8BFC9]' : 'text-[#1E222B]';

              if (isAnalysis) {
                // 60_解析页_判题错误: Correct -> solid green, User wrong -> solid red
                if (isCorrectOpt) {
                  circleClass = 'border-[#12B981] bg-[#12B981] text-white font-semibold';
                } else if (isSelected && !isCorrectOpt) {
                  circleClass = 'border-[#FA4D4F] bg-[#FA4D4F] text-white font-semibold';
                }
              } else {
                // Answering Mode: ONLY blue selected state, NEVER right/wrong!
                if (isSelected) {
                  circleClass = 'border-[#2F7BFF] bg-[#2F7BFF] text-white font-semibold';
                } else if (isEliminated) {
                  circleClass = darkMode
                    ? 'border-[#2D313B] text-[#525866] bg-transparent'
                    : 'border-[#ECEFF4] text-[#C5CBD6] bg-white';
                  textClass = darkMode ? 'text-[#525866]' : 'text-[#B8BFC9]';
                }
              }

              return (
                <button
                  key={opt.key}
                  type="button"
                  onContextMenu={(e) => {
                    if (!isAnalysis && !drawMode) {
                      e.preventDefault();
                      toggleEliminate(activeQuestion.id, opt.key);
                    }
                  }}
                  onPointerDown={() => {
                    if (isAnalysis || drawMode) return;
                    longPressedFlagRef.current = false;
                    if (longPressRef.current) window.clearTimeout(longPressRef.current);
                    longPressRef.current = window.setTimeout(() => {
                      longPressedFlagRef.current = true;
                      toggleEliminate(activeQuestion.id, opt.key);
                    }, 380);
                  }}
                  onPointerUp={() => {
                    if (longPressRef.current) {
                      window.clearTimeout(longPressRef.current);
                      longPressRef.current = null;
                    }
                  }}
                  onPointerLeave={() => {
                    if (longPressRef.current) {
                      window.clearTimeout(longPressRef.current);
                      longPressRef.current = null;
                    }
                  }}
                  onClick={() => {
                    if (longPressedFlagRef.current) {
                      longPressedFlagRef.current = false;
                      return;
                    }
                    handleSelectOption(opt.key);
                  }}
                  className="w-full flex items-center gap-3.5 text-left py-1 rounded-xl cursor-pointer active:opacity-75 transition-opacity"
                >
                  <span
                    className={`relative w-[36px] h-[36px] rounded-full border flex items-center justify-center text-[15px] font-medium shrink-0 transition-colors ${circleClass}`}
                  >
                    {opt.key}
                    {/* 53 & 56 Diagonal Strikethrough Line for Eliminated Option */}
                    {!isAnalysis && isEliminated && !isSelected && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute w-[42px] h-[1.5px] bg-[#D5DBE5] rotate-45"
                      />
                    )}
                  </span>
                  <span className={`${optionTextClass} leading-snug ${textClass}`}>
                    {opt.text}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Interactive Brush Drawing Canvas Overlay (always renders saved annotations; captures pointer when drawMode=true) */}
          <canvas
            ref={canvasRef}
            onPointerDown={handleCanvasDown}
            onPointerMove={handleCanvasMove}
            onPointerUp={handleCanvasUp}
            onPointerCancel={handleCanvasUp}
            className={`absolute inset-0 w-full h-full touch-none ${
              drawMode
                ? 'z-20 cursor-crosshair bg-black/[0.07]'
                : 'z-10 pointer-events-none'
            }`}
          />
        </div>

        {/* POST-SUBMIT ANALYSIS CARDS (1:1 还原 60 & 61) */}
        {isAnalysis && (
          <div className="px-3 pt-3 space-y-3">
            {/* Judge Summary & 3 Metrics Card */}
            <div
              className={`rounded-[16px] p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)] ${
                darkMode ? 'bg-[#1E222A]' : 'bg-white'
              }`}
            >
              <div
                className={`rounded-[10px] px-4 py-3 flex items-center justify-around text-[14px] ${
                  darkMode ? 'bg-[#262B35]' : 'bg-[#F5F7FA]'
                }`}
              >
                <div>
                  <span className="text-[#7D8594]">正确答案：</span>
                  <strong className="text-[#12B981] font-bold text-[15px]">
                    {activeQuestion.correctKey}
                  </strong>
                </div>
                <div>
                  <span className="text-[#7D8594]">你的答案：</span>
                  <strong
                    className={`font-bold text-[15px] ${
                      !currentUserAns
                        ? 'text-[#9AA1AE]'
                        : isCurrentCorrect
                        ? 'text-[#12B981]'
                        : 'text-[#FA4D4F]'
                    }`}
                  >
                    {currentUserAns || '未答'}
                  </strong>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 text-center divide-x divide-slate-100/80 dark:divide-slate-800">
                <div>
                  <div className="text-[22px] font-bold text-[#2F7BFF] tabular-nums leading-none">
                    {perQuestionSec}
                    <span className="text-[12px] font-normal ml-0.5">秒</span>
                  </div>
                  <div className="mt-1.5 text-[11.5px] text-[#8E95A2]">答题时间</div>
                </div>
                <div>
                  <div className="text-[22px] font-bold text-[#12B981] tabular-nums leading-none">
                    {activeQuestion.accuracyRate.replace('%', '')}
                    <span className="text-[12px] font-normal ml-0.5">%</span>
                  </div>
                  <div className="mt-1.5 text-[11.5px] text-[#8E95A2]">全站正确率</div>
                </div>
                <div>
                  <div className="text-[22px] font-bold text-[#FA4D4F] leading-none">
                    {trapOptionKey}
                  </div>
                  <div className="mt-1.5 text-[11.5px] text-[#8E95A2]">易错项</div>
                </div>
              </div>
            </div>

            {/* 解析视频 Card (61_解析页_视频与文字解析展开.png) */}
            <div
              className={`rounded-[16px] p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)] ${
                darkMode ? 'bg-[#1E222A]' : 'bg-white'
              }`}
            >
              <div className="flex items-center gap-2 mb-3">
                <span className="relative inline-flex items-center w-4 h-3">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#2F7BFF]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#9EC5FF] -ml-1" />
                </span>
                <h3 className="text-[15.5px] font-bold">解析视频</h3>
              </div>

              <div
                onClick={() => setShowVideoPlayer(true)}
                className="relative w-full aspect-[16/9] rounded-xl overflow-hidden bg-gradient-to-br from-[#6A604D] via-[#7A705D] to-[#5D5342] flex flex-col items-center justify-center cursor-pointer group"
              >
                {/* Top-right Gold VIP Badge */}
                <span className="absolute top-0 right-0 px-3 py-1 rounded-bl-xl bg-gradient-to-r from-[#F9D98B] to-[#E6B85C] text-[#5B3B07] text-[11px] font-bold">
                  👑 会员专享
                </span>

                {/* Subtle Classroom Illustration Backdrop */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-4 rounded-lg border border-white/10 bg-white/[0.04]"
                />

                {/* Play Button */}
                <div className="relative z-10 w-12 h-12 rounded-full bg-black/55 text-white flex items-center justify-center group-active:scale-90 transition-transform shadow-lg">
                  <Play className="w-5 h-5 fill-white ml-0.5" />
                </div>

                {/* Bottom Trial Notice */}
                <div className="relative z-10 mt-3 inline-flex items-center gap-1 text-[12px] text-white/90">
                  <Bell className="w-3.5 h-3.5 text-[#F6C453] fill-[#F6C453]" />
                  <span>送你3天免费观看权益 &gt;</span>
                </div>
              </div>

              {/* Rating & Comment Footer */}
              <div className="mt-3 flex items-center justify-between text-[12px] text-[#8E95A2]">
                <div className="flex items-center gap-1">
                  {[0, 1, 2, 3, 4].map((s) => (
                    <Star key={s} className="w-3.5 h-3.5 text-[#DCE1EA] fill-[#DCE1EA]" />
                  ))}
                  <span className="ml-1 tabular-nums">0.0分</span>
                </div>
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <MessageSquare className="w-3.5 h-3.5 text-[#B4BCC9]" />0
                </span>
              </div>
            </div>

            {/* 文字解析 Card (61_解析页_视频与文字解析展开.png) */}
            <div
              className={`rounded-[16px] p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)] ${
                darkMode ? 'bg-[#1E222A]' : 'bg-white'
              }`}
            >
              <button
                type="button"
                onClick={() => setAnalysisExpanded((v) => !v)}
                className="w-full flex items-center justify-between cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <span className="relative inline-flex items-center w-4 h-3">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#2F7BFF]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#9EC5FF] -ml-1" />
                  </span>
                  <h3 className="text-[15.5px] font-bold">解析</h3>
                </div>
                {analysisExpanded ? (
                  <ChevronUp className="w-4.5 h-4.5 text-[#B4BCC9]" />
                ) : (
                  <ChevronDown className="w-4.5 h-4.5 text-[#B4BCC9]" />
                )}
              </button>

              {analysisExpanded && (
                <div
                  className={`mt-3 space-y-2.5 text-[14.5px] leading-[1.78] ${
                    darkMode ? 'text-[#B8BFC9]' : 'text-[#2C323B]'
                  }`}
                >
                  <p className="font-medium">本题考查{activeQuestion.knowledgePoint}。</p>
                  <p>{activeQuestion.analysis}</p>
                  <div className="pt-2 flex items-center justify-between text-[12px] text-[#8E95A2] border-t border-slate-100/80 dark:border-slate-800">
                    <span>考点：{activeQuestion.knowledgePoint}</span>
                    <span>正确率 {activeQuestion.accuracyRate}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 50_答题页_更多菜单_收藏与字号夜间.png — Top-Right Popover */}
      {showMoreMenu && (
        <div
          onClick={() => setShowMoreMenu(false)}
          className="absolute inset-0 z-40"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`absolute top-[98px] right-3 w-[178px] rounded-[14px] p-3.5 shadow-[0_10px_30px_rgba(15,23,42,0.16)] border animate-fade-scale ${
              darkMode
                ? 'bg-[#262A33] border-[#353A46] text-[#E4E7ED]'
                : 'bg-white border-slate-100 text-[#1E222B]'
            }`}
          >
            {/* 收藏本题 */}
            <button
              type="button"
              onClick={() => {
                toggleFavorite(activeQuestion.id);
                setShowMoreMenu(false);
              }}
              className="w-full py-1.5 flex items-center gap-2.5 text-[14.5px] cursor-pointer"
            >
              <Star
                className={`w-[19px] h-[19px] ${
                  isCurrentFav ? 'text-[#FFB300] fill-[#FFB300]' : ''
                }`}
                strokeWidth={1.7}
              />
              <span>{isCurrentFav ? '已收藏本题' : '收藏本题'}</span>
            </button>

            {/* 字号三档 Aa */}
            <div className="mt-3 pt-2.5 border-t border-slate-100/70 dark:border-slate-700/60 flex items-center justify-between px-1">
              {(
                [
                  { id: 'sm', sizeClass: 'text-[13px]' },
                  { id: 'md', sizeClass: 'text-[16px]' },
                  { id: 'lg', sizeClass: 'text-[20px]' },
                ] as const
              ).map((item) => {
                const active = fontSize === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setFontSize(item.id)}
                    className={`px-1.5 py-0.5 rounded cursor-pointer transition-colors ${item.sizeClass} ${
                      active
                        ? darkMode
                          ? 'text-white font-bold'
                          : 'text-[#1E222B] font-bold'
                        : 'text-[#8E95A2] font-normal'
                    }`}
                  >
                    Aa
                  </button>
                );
              })}
            </div>

            {/* 日间 / 夜间 分段开关 */}
            <div
              className={`mt-3 p-[3px] rounded-full grid grid-cols-2 text-[12.5px] ${
                darkMode ? 'bg-[#1A1C20]' : 'bg-[#F2F4F7]'
              }`}
            >
              <button
                type="button"
                onClick={() => setDarkMode(false)}
                className={`py-1 rounded-full font-medium cursor-pointer transition-all ${
                  !darkMode
                    ? 'bg-white text-[#1E222B] shadow-xs'
                    : 'text-[#8E95A2]'
                }`}
              >
                日间
              </button>
              <button
                type="button"
                onClick={() => setDarkMode(true)}
                className={`py-1 rounded-full font-medium cursor-pointer transition-all ${
                  darkMode
                    ? 'bg-[#343A46] text-white shadow-xs'
                    : 'text-[#7D8594]'
                }`}
              >
                夜间
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 54 / 55 / 57 答题卡弹窗（答题中只分蓝已答/灰未答+橙旗标记；解析态分红错/绿对/灰未答+橙旗） */}
      {showSheet && (
        <div
          onClick={() => setShowSheet(false)}
          className="absolute inset-0 bg-black/50 z-40 flex items-end"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full rounded-t-[20px] px-5 pt-4 pb-6 animate-slide-up ${
              darkMode ? 'bg-[#22262E] text-[#E4E7ED]' : 'bg-white text-[#1E222B]'
            }`}
          >
            <div className="relative flex items-center justify-center pb-5">
              <h3 className="text-[16.5px] font-bold">答题卡</h3>
              <button
                type="button"
                onClick={() => setShowSheet(false)}
                aria-label="关闭答题卡"
                className="absolute right-0 w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-6 gap-y-4 gap-x-2 pb-7">
              {questions.map((q, idx) => {
                const ans = answers[q.id];
                const isPinned = pinnedIds.includes(q.id);
                const isCurrent = !isAnalysis
                  ? idx === currentIndex
                  : q.id === activeQuestion.id;

                let btnStyle = darkMode
                  ? 'bg-[#2E333E] text-[#9AA1AE]'
                  : 'bg-[#F5F7FA] text-[#333B48]';

                if (isAnalysis) {
                  if (ans) {
                    btnStyle =
                      ans === q.correctKey
                        ? 'bg-[#12B981] text-white'
                        : 'bg-[#FA4D4F] text-white';
                  }
                } else {
                  // Verified Real-App Rule: Answering Mode ONLY shows blue (answered) / gray (unanswered)
                  if (ans) {
                    btnStyle = 'bg-[#2F7BFF] text-white';
                  } else if (isCurrent) {
                    btnStyle = darkMode
                      ? 'bg-[#24324E] text-[#60A5FA] ring-1.5 ring-[#3B82FF]'
                      : 'bg-[#EEF4FF] text-[#2F7BFF] ring-1.5 ring-[#2F7BFF]';
                  }
                }

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      if (isAnalysis) {
                        openAnalysis('all', q.id);
                      } else {
                        setCurrentIndex(idx);
                      }
                      setShowSheet(false);
                    }}
                    className={`relative w-10 h-10 mx-auto rounded-full text-[14px] font-medium tabular-nums flex items-center justify-center transition-all cursor-pointer ${btnStyle}`}
                  >
                    {idx + 1}
                    {isPinned && (
                      <span className="absolute -top-1 -right-1 w-[17px] h-[17px] rounded-full bg-[#FF8800] border-[1.5px] border-white flex items-center justify-center shadow-xs">
                        <PushPinIcon active dark={false} size="xs" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {!isAnalysis ? (
              <button
                type="button"
                onClick={handleRequestSubmit}
                className="w-full h-[46px] rounded-full bg-gradient-to-r from-[#3B82FF] to-[#296BFF] text-white text-[15.5px] font-semibold shadow-[0_6px_16px_rgba(47,123,255,0.28)] active:scale-[0.98] transition-transform cursor-pointer"
              >
                交卷
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setShowSheet(false);
                  setMode('report');
                }}
                className="w-full h-[44px] rounded-full bg-[#EAF1FF] text-[#2F7BFF] text-[15px] font-semibold cursor-pointer"
              >
                返回练习报告
              </button>
            )}
          </div>
        </div>
      )}

      {/* 58_交卷确认弹窗_未完成提醒.png */}
      {showSubmitConfirm && (
        <div
          onClick={() => setShowSubmitConfirm(false)}
          className="absolute inset-0 z-50 bg-black/52 flex items-center justify-center px-9 animate-fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full rounded-[18px] px-6 pt-6 pb-5 shadow-2xl animate-fade-scale ${
              darkMode ? 'bg-[#252A33] text-[#E4E7ED]' : 'bg-white text-[#1E222B]'
            }`}
          >
            <p className="text-[15px] leading-[1.68] text-center">
              您当前还有题目未完成作答，且本系统不支持二次提交。提交后将无法补充录入剩余题目答案，确定交卷吗？
            </p>
            <div className="mt-6 grid grid-cols-2 gap-3.5">
              <button
                type="button"
                onClick={() => setShowSubmitConfirm(false)}
                className={`h-[40px] rounded-full text-[15px] font-medium cursor-pointer active:scale-[0.98] transition-transform ${
                  darkMode ? 'bg-[#25324E] text-[#60A5FA]' : 'bg-[#EAF1FF] text-[#2F7BFF]'
                }`}
              >
                取消
              </button>
              <button
                type="button"
                onClick={finalizeSubmit}
                className="h-[40px] rounded-full bg-gradient-to-r from-[#3B82FF] to-[#296BFF] text-white text-[15px] font-medium shadow-[0_4px_12px_rgba(47,123,255,0.3)] cursor-pointer active:scale-[0.98] transition-transform"
              >
                确定
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Video Explanation Player from Analysis Card (61) */}
      {showVideoPlayer && (
        <VideoPlayerOverlay
          title={`第 ${activePos + 1} 题 · ${activeQuestion.knowledgePoint}精讲`}
          teacher="粉笔政治理论教研名师"
          onClose={() => setShowVideoPlayer(false)}
        />
      )}

      {/* Toast */}
      {toastMsg && (
        <div className="pointer-events-none absolute top-[106px] left-1/2 -translate-x-1/2 z-50 px-3.5 py-1.5 rounded-full bg-slate-900/85 text-white text-[12px] shadow-md whitespace-nowrap">
          {toastMsg}
        </div>
      )}
    </div>
  );
};
