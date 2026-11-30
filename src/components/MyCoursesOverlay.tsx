import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowUpToLine,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  EyeOff,
  Filter,
  MessageCircle,
  Play,
  Search,
  X,
} from 'lucide-react';
import { TEACHER_AVATARS } from '../data/fenbiData';
import { StatusBar } from './FenbiIcons';
import { UnifiedTabBar } from './UnifiedTabBar';
import { useCutoutImage } from './PracticeGuideOverlay';

const SWIPE_GUIDE_IMG = '/src/assets/images/guide_swipe_left_1795765113976.jpg';
const HIDDEN_EYE_GUIDE_IMG = '/src/assets/images/guide_hidden_eye_1795765115270.jpg';
const EMPTY_MARK_IMG = '/src/assets/images/empty_course_mark_1795765115393.jpg';

interface MyCoursesOverlayProps {
  hasSeenGuide: boolean;
  onCompleteGuide: () => void;
  onClose: () => void;
}

type MyCourseCategory = '公考笔试' | '事业单位' | '教师' | '就业学院' | '公考面试' | '军队文职';
type SubView = 'list' | 'detail' | 'bookmarks' | 'hidden' | 'calendar';
type GuideStep = null | 'swipe' | 'hidden_eye';

type LessonStatus = '未观看' | '未看完' | '已看完' | '待直播';

interface MyCourseLesson {
  id: string;
  title: string;
  dateTime: string;
  duration: string;
  subject: '申论' | '面试';
  teacher: string;
  status: LessonStatus;
  comments: number;
  rating: string;
  handout: string | null;
  bookmarked: boolean;
  cached: boolean;
}

interface MyCourseRecord {
  id: string;
  category: MyCourseCategory;
  title: string;
  dateRange: string;
  lessonCountText: string;
  teacherName: string;
  teacherAvatar: string;
  pinned: boolean;
  hidden: boolean;
  lessons: MyCourseLesson[];
}

const MY_COURSE_CATEGORIES: MyCourseCategory[] = [
  '公考笔试',
  '事业单位',
  '教师',
  '就业学院',
  '公考面试',
  '军队文职',
];

const INITIAL_MY_COURSES: MyCourseRecord[] = [
  {
    id: 'mc-1',
    category: '公考笔试',
    title: '2025国考申论急救包',
    dateRange: '2024.12.1-2025.1.16',
    lessonCountText: '1课时',
    teacherName: '李梦圆',
    teacherAvatar: TEACHER_AVATARS[1],
    pinned: false,
    hidden: false,
    lessons: [
      {
        id: 'mc-1-l1',
        title: '2025国考申论考前急救：大作文立意与高频主题冲刺',
        dateTime: '2024.12.01 19:00-21:00',
        duration: '120分钟',
        subject: '申论',
        teacher: '李梦圆',
        status: '未观看',
        comments: 348,
        rating: '4.9分',
        handout: null,
        bookmarked: false,
        cached: false,
      },
    ],
  },
];

const STATUS_FILTER_OPTIONS = ['全部', '未观看', '未看完', '已看完', '待直播'] as const;
const SUBJECT_FILTER_OPTIONS = ['全部', '申论', '面试'] as const;
const TEACHER_FILTER_OPTIONS = ['全部', '李梦圆'] as const;

const CALENDAR_DAYS = [
  { label: '日', day: 1, hasLesson: true },
  { label: '一', day: 2, hasLesson: false },
  { label: '二', day: 3, hasLesson: false },
  { label: '三', day: 4, hasLesson: false },
  { label: '四', day: 5, hasLesson: false },
  { label: '五', day: 6, hasLesson: false },
  { label: '六', day: 7, hasLesson: false },
];

const CalendarBadgeIcon: React.FC = () => (
  <svg width="21" height="21" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="shrink-0">
    <rect x="2.5" y="4.5" width="19" height="17" rx="4.5" fill="url(#calGrad)" />
    <path
      d="M7.5 2.8V6.2M16.5 2.8V6.2"
      stroke="#3B82F6"
      strokeWidth="2.1"
      strokeLinecap="round"
    />
    <path
      d="M8.5 13.8L11 16.2L15.8 11.2"
      stroke="#FFFFFF"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <defs>
      <linearGradient id="calGrad" x1="3" y1="4.5" x2="21" y2="21.5" gradientUnits="userSpaceOnUse">
        <stop stopColor="#6EA8FF" />
        <stop offset="1" stopColor="#3B7BFF" />
      </linearGradient>
    </defs>
  </svg>
);

export const MyCoursesOverlay: React.FC<MyCoursesOverlayProps> = ({
  hasSeenGuide,
  onCompleteGuide,
  onClose,
}) => {
  const swipeGuideSrc = useCutoutImage(SWIPE_GUIDE_IMG, false);
  const hiddenEyeGuideSrc = useCutoutImage(HIDDEN_EYE_GUIDE_IMG, false);
  const emptyMarkSrc = useCutoutImage(EMPTY_MARK_IMG, true);

  const [subView, setSubView] = useState<SubView>('list');
  const [category, setCategory] = useState<MyCourseCategory>('公考笔试');
  const [courses, setCourses] = useState<MyCourseRecord[]>(INITIAL_MY_COURSES);
  const [selectedCourseId, setSelectedCourseId] = useState<string>('mc-1');

  // Inline search inside 我的课程
  const [showSearchBar, setShowSearchBar] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Swipe-left state
  const [swipedCourseId, setSwipedCourseId] = useState<string | null>(null);
  const dragRef = useRef<{
    id: string | null;
    startX: number;
    startY: number;
    moved: boolean;
  }>({ id: null, startX: 0, startY: 0, moved: false });

  // One-time 2-step guide: Step 1 swipe -> Step 2 top-right eye
  const [guideStep, setGuideStep] = useState<GuideStep>(() => (hasSeenGuide ? null : 'swipe'));

  // Course Detail Filter Drawer state (matching screenshot 1:1)
  const [showFilterDrawer, setShowFilterDrawer] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('全部');
  const [subjectFilter, setSubjectFilter] = useState<string>('全部');
  const [teacherFilter, setTeacherFilter] = useState<string>('全部');
  const [draftStatus, setDraftStatus] = useState<string>('全部');
  const [draftSubject, setDraftSubject] = useState<string>('全部');
  const [draftTeacher, setDraftTeacher] = useState<string>('全部');

  // Calendar selected day
  const [selectedDay, setSelectedDay] = useState<number>(1);

  // Toast feedback
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
      toastTimerRef.current = null;
    }, 1800);
  };

  const finishGuide = () => {
    setGuideStep(null);
    onCompleteGuide();
  };

  const visibleCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return courses
      .filter((c) => !c.hidden && c.category === category)
      .filter(
        (c) =>
          !q ||
          c.title.toLowerCase().includes(q) ||
          c.teacherName.toLowerCase().includes(q),
      )
      .sort((a, b) => Number(b.pinned) - Number(a.pinned));
  }, [courses, category, searchQuery]);

  const hiddenCourses = useMemo(() => courses.filter((c) => c.hidden), [courses]);

  const selectedCourse = useMemo(
    () => courses.find((c) => c.id === selectedCourseId) ?? courses[0],
    [courses, selectedCourseId],
  );

  const availableStatuses = useMemo(() => {
    const set = new Set<string>(['全部']);
    selectedCourse?.lessons.forEach((l) => set.add(l.status));
    return set;
  }, [selectedCourse]);

  const filteredLessons = useMemo(() => {
    if (!selectedCourse) return [];
    return selectedCourse.lessons.filter((lesson) => {
      if (statusFilter !== '全部' && lesson.status !== statusFilter) return false;
      if (subjectFilter !== '全部' && lesson.subject !== subjectFilter) return false;
      if (teacherFilter !== '全部' && lesson.teacher !== teacherFilter) return false;
      return true;
    });
  }, [selectedCourse, statusFilter, subjectFilter, teacherFilter]);

  const bookmarkedLessons = useMemo(() => {
    if (!selectedCourse) return [];
    return selectedCourse.lessons.filter((l) => l.bookmarked);
  }, [selectedCourse]);

  const toggleHideCourse = (courseId: string) => {
    setCourses((prev) =>
      prev.map((c) => (c.id === courseId ? { ...c, hidden: !c.hidden } : c)),
    );
    setSwipedCourseId(null);
    const target = courses.find((c) => c.id === courseId);
    showToast(target?.hidden ? '已恢复到课程列表' : '已隐藏课程，可在右上角查看');
  };

  const togglePinCourse = (courseId: string) => {
    setCourses((prev) =>
      prev.map((c) => (c.id === courseId ? { ...c, pinned: !c.pinned } : c)),
    );
    setSwipedCourseId(null);
    const target = courses.find((c) => c.id === courseId);
    showToast(target?.pinned ? '已取消置顶' : '已置顶该课程');
  };

  const toggleLessonWatched = (courseId: string, lessonId: string) => {
    setCourses((prev) =>
      prev.map((c) =>
        c.id !== courseId
          ? c
          : {
              ...c,
              lessons: c.lessons.map((l) =>
                l.id !== lessonId
                  ? l
                  : { ...l, status: l.status === '已看完' ? '未观看' : '已看完' },
              ),
            },
      ),
    );
  };

  const toggleLessonCached = (courseId: string) => {
    setCourses((prev) =>
      prev.map((c) =>
        c.id !== courseId
          ? c
          : {
              ...c,
              lessons: c.lessons.map((l) => ({ ...l, cached: true })),
            },
      ),
    );
    showToast('已加入离线缓存队列');
  };

  const openFilterDrawer = () => {
    if (showFilterDrawer) {
      setShowFilterDrawer(false);
      return;
    }
    setDraftStatus(statusFilter);
    setDraftSubject(subjectFilter);
    setDraftTeacher(teacherFilter);
    setShowFilterDrawer(true);
  };

  const startCardSwipe = (courseId: string, clientX: number, clientY: number) => {
    dragRef.current = { id: courseId, startX: clientX, startY: clientY, moved: false };
  };

  const endCardSwipe = (courseId: string, clientX: number, clientY: number) => {
    const drag = dragRef.current;
    if (drag.id !== courseId) return;
    const dx = clientX - drag.startX;
    const dy = clientY - drag.startY;
    dragRef.current.id = null;

    if (Math.abs(dx) > 28 && Math.abs(dx) > Math.abs(dy)) {
      dragRef.current.moved = true;
      if (dx < -28) {
        setSwipedCourseId(courseId);
      } else if (dx > 28) {
        setSwipedCourseId(null);
      }
    }
  };

  const activeFilterCount =
    (statusFilter !== '全部' ? 1 : 0) +
    (subjectFilter !== '全部' ? 1 : 0) +
    (teacherFilter !== '全部' ? 1 : 0);

  // =========================================================================
  // SUB-VIEW: 课程标记 (1:1 of image_fea9f3bc.png)
  // =========================================================================
  if (subView === 'bookmarks') {
    return (
      <div className="absolute inset-0 z-[65] bg-[#F7F8FA] flex flex-col animate-fade-scale">
        <div className="bg-white shrink-0 h-[54px]">
          <StatusBar time="9:41" />
        </div>
        <div className="h-[46px] bg-white px-3 flex items-center justify-between border-b border-slate-100/80 shrink-0">
          <button
            type="button"
            onClick={() => setSubView('detail')}
            className="w-8 h-8 flex items-center justify-center text-[#1A1D24] cursor-pointer active:opacity-60"
            aria-label="返回课时列表"
          >
            <ChevronLeft className="w-[22px] h-[22px] stroke-[1.8]" />
          </button>
          <h1 className="text-[17px] font-semibold text-[#1A1D24]">课程标记</h1>
          <span className="w-8" />
        </div>

        <div className="flex-1 flex flex-col items-center justify-center px-6">
          {bookmarkedLessons.length === 0 ? (
            <div className="flex flex-col items-center -mt-12">
              <img
                src={emptyMarkSrc}
                alt="暂无内容"
                referrerPolicy="no-referrer"
                draggable={false}
                className="w-[110px] h-[110px] object-contain opacity-90 select-none"
              />
              <span className="mt-2 text-[13.5px] text-[#9CA3AF]">暂无内容</span>
            </div>
          ) : (
            <div className="w-full self-start pt-3 space-y-2.5">
              {bookmarkedLessons.map((lesson) => (
                <div
                  key={lesson.id}
                  className="bg-white rounded-[14px] p-4 border border-slate-100"
                >
                  <div className="text-[14.5px] font-semibold text-[#1A1D24]">
                    {lesson.title}
                  </div>
                  <div className="mt-1.5 text-[12px] text-[#8E96A4]">
                    {lesson.dateTime} · {lesson.teacher}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // SUB-VIEW: 隐藏的课程 (triggered by top-right EyeOff button)
  // =========================================================================
  if (subView === 'hidden') {
    return (
      <div className="absolute inset-0 z-[65] bg-[#F7F8FA] flex flex-col animate-fade-scale">
        <div className="bg-white shrink-0 h-[54px]">
          <StatusBar time="9:41" />
        </div>
        <div className="h-[46px] bg-white px-3 flex items-center justify-between border-b border-slate-100/80 shrink-0">
          <button
            type="button"
            onClick={() => setSubView('list')}
            className="w-8 h-8 flex items-center justify-center text-[#1A1D24] cursor-pointer active:opacity-60"
            aria-label="返回我的课程"
          >
            <ChevronLeft className="w-[22px] h-[22px] stroke-[1.8]" />
          </button>
          <h1 className="text-[17px] font-semibold text-[#1A1D24]">隐藏的课程</h1>
          <span className="w-8" />
        </div>

        <div className="flex-1 overflow-y-auto px-3.5 pt-3 pb-6">
          {hiddenCourses.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center -mt-10">
              <img
                src={emptyMarkSrc}
                alt="暂无隐藏课程"
                referrerPolicy="no-referrer"
                draggable={false}
                className="w-[106px] h-[106px] object-contain opacity-90 select-none"
              />
              <span className="mt-2 text-[13.5px] text-[#9CA3AF]">暂无隐藏课程</span>
              <span className="mt-1 text-[11.5px] text-[#B4BCC8]">
                在「我的课程」左滑卡片即可隐藏课程
              </span>
            </div>
          ) : (
            <div className="space-y-2.5">
              {hiddenCourses.map((course) => (
                <div
                  key={course.id}
                  className="bg-white rounded-[14px] p-4 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-[15px] font-bold text-[#1A1D24] truncate">
                      {course.title}
                    </div>
                    <div className="mt-1 text-[12px] text-[#8E96A4] tabular-nums">
                      {course.dateRange} · {course.lessonCountText}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleHideCourse(course.id)}
                    className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#EEF4FF] text-[#2E74FF] text-[12px] font-semibold cursor-pointer active:opacity-80"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>取消隐藏</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // SUB-VIEW: 课程日历
  // =========================================================================
  if (subView === 'calendar') {
    return (
      <div className="absolute inset-0 z-[65] bg-[#F5F7FA] flex flex-col animate-fade-scale">
        <div className="bg-white shrink-0 h-[54px]">
          <StatusBar time="9:41" />
        </div>
        <div className="h-[46px] bg-white px-3 flex items-center justify-between border-b border-slate-100/80 shrink-0">
          <button
            type="button"
            onClick={() => setSubView('list')}
            className="w-8 h-8 flex items-center justify-center text-[#1A1D24] cursor-pointer active:opacity-60"
            aria-label="返回我的课程"
          >
            <ChevronLeft className="w-[22px] h-[22px] stroke-[1.8]" />
          </button>
          <h1 className="text-[17px] font-semibold text-[#1A1D24]">课程日历</h1>
          <span className="w-8" />
        </div>

        <div className="bg-white px-4 pt-3 pb-4 rounded-b-[16px] shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
          <div className="text-[14px] font-semibold text-[#1A1D24] mb-3 tabular-nums">
            2024年12月
          </div>
          <div className="grid grid-cols-7 gap-1 text-center">
            {CALENDAR_DAYS.map((item) => {
              const active = selectedDay === item.day;
              return (
                <button
                  key={item.day}
                  type="button"
                  onClick={() => setSelectedDay(item.day)}
                  className="flex flex-col items-center py-1 cursor-pointer"
                >
                  <span className="text-[11px] text-[#9CA3AF] mb-1.5">{item.label}</span>
                  <span
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-[13.5px] font-semibold tabular-nums transition-colors ${
                      active ? 'bg-[#2E74FF] text-white' : 'text-[#1A1D24]'
                    }`}
                  >
                    {item.day}
                  </span>
                  <span
                    className={`mt-1 w-1.5 h-1.5 rounded-full ${
                      item.hasLesson ? 'bg-[#2E74FF]' : 'bg-transparent'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-3.5 pt-3.5">
          {selectedDay === 1 ? (
            <button
              type="button"
              onClick={() => {
                setSelectedCourseId('mc-1');
                setSubView('detail');
              }}
              className="w-full bg-white rounded-[14px] p-4 text-left cursor-pointer active:scale-[0.99] transition-transform"
            >
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-semibold text-[#2E74FF] tabular-nums">
                  19:00 - 21:00
                </span>
                <span className="text-[11.5px] text-[#8E96A4]">申论</span>
              </div>
              <div className="mt-1.5 text-[15px] font-bold text-[#1A1D24]">
                2025国考申论急救包
              </div>
              <div className="mt-2.5 flex items-center gap-2">
                <img
                  src={TEACHER_AVATARS[1]}
                  alt="李梦圆"
                  referrerPolicy="no-referrer"
                  className="w-6 h-6 rounded-full object-cover object-top"
                />
                <span className="text-[12px] text-[#6B7280]">李梦圆 · 1课时</span>
              </div>
            </button>
          ) : (
            <div className="h-[260px] flex flex-col items-center justify-center">
              <img
                src={emptyMarkSrc}
                alt="当日暂无排课"
                referrerPolicy="no-referrer"
                draggable={false}
                className="w-[96px] h-[96px] object-contain opacity-85 select-none"
              />
              <span className="mt-2 text-[13px] text-[#9CA3AF]">当日暂无排课安排</span>
            </div>
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // SUB-VIEW: 课程详情 / 课时列表 + 顶部筛选抽屉 (1:1 of image_7d4e46e3.png)
  // =========================================================================
  if (subView === 'detail' && selectedCourse) {
    return (
      <div className="absolute inset-0 z-[65] bg-[#F5F7FA] flex flex-col overflow-hidden animate-fade-scale">
        {/* Status Bar + Top Bar (z-50 stays cleanly above filter backdrop) */}
        <div className="relative z-50 bg-white shrink-0">
          <div className="h-[54px]">
            <StatusBar time="9:41" />
          </div>
          <div className="h-[46px] px-3 flex items-center justify-between border-b border-slate-100/70">
          <button
            type="button"
            onClick={() => {
              setShowFilterDrawer(false);
              setSubView('list');
            }}
            className="w-8 h-8 flex items-center justify-center text-[#1A1D24] cursor-pointer active:opacity-60"
            aria-label="返回我的课程"
          >
            <ChevronLeft className="w-[22px] h-[22px] stroke-[1.8]" />
          </button>

          <div className="text-[15.5px] font-semibold text-[#1A1D24] truncate max-w-[210px]">
            {showFilterDrawer ? '' : selectedCourse.title}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={openFilterDrawer}
              className={`relative w-8 h-8 rounded-full flex items-center justify-center cursor-pointer transition-colors ${
                showFilterDrawer || activeFilterCount > 0
                  ? 'text-[#2E74FF]'
                  : 'text-[#1A1D24]'
              }`}
              aria-label="筛选课时"
              aria-expanded={showFilterDrawer}
            >
              <Filter className="w-[19px] h-[19px] stroke-[1.85]" />
              {activeFilterCount > 0 && !showFilterDrawer && (
                <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#2E74FF]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => toggleLessonCached(selectedCourse.id)}
              className="w-8 h-8 rounded-full flex items-center justify-center text-[#1A1D24] cursor-pointer active:opacity-60"
              aria-label="下载离线缓存"
            >
              <Download className="w-[19px] h-[19px] stroke-[1.85]" />
            </button>
          </div>
        </div>
        </div>

        {/* Body + Overlay Filter Drawer */}
        <div className="relative flex-1 min-h-0 flex flex-col">
          <div className="flex-1 overflow-y-auto px-3.5 pt-3 pb-8 space-y-3">
            {/* Course Summary Strip */}
            <div className="bg-white rounded-[14px] px-4 py-3.5 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[15px] font-bold text-[#1A1D24] truncate">
                  {selectedCourse.title}
                </div>
                <div className="mt-1 text-[12px] text-[#8E96A4] tabular-nums">
                  {selectedCourse.dateRange} · {selectedCourse.lessonCountText}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSubView('bookmarks')}
                className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F5F7FA] text-[12px] text-[#4B5563] font-medium cursor-pointer active:bg-[#EEF4FF] active:text-[#2E74FF]"
              >
                <Bookmark className="w-3.5 h-3.5" />
                <span>课程标记</span>
              </button>
            </div>

            {/* Lessons List */}
            {filteredLessons.length > 0 ? (
              filteredLessons.map((lesson) => (
                <div
                  key={lesson.id}
                  className="bg-white rounded-[14px] p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="text-[14.5px] font-semibold text-[#1A1D24] leading-snug">
                        {lesson.title}
                      </div>
                      <div className="mt-1.5 flex items-center gap-2 text-[12px] text-[#8E96A4] tabular-nums">
                        <span>{lesson.dateTime}</span>
                        <span>·</span>
                        <span>{lesson.subject}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleLessonWatched(selectedCourse.id, lesson.id)}
                      className={`shrink-0 inline-flex items-center gap-1 px-2.5 h-7 rounded-full text-[11.5px] font-semibold cursor-pointer transition-colors ${
                        lesson.status === '已看完'
                          ? 'bg-emerald-50 text-emerald-600'
                          : 'bg-[#EEF4FF] text-[#2E74FF]'
                      }`}
                    >
                      {lesson.status === '已看完' ? (
                        <>
                          <Check className="w-3 h-3" />
                          <span>已看完</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3 h-3 fill-current" />
                          <span>未观看</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Teacher */}
                  <div className="flex items-center gap-2">
                    <img
                      src={selectedCourse.teacherAvatar}
                      alt={lesson.teacher}
                      referrerPolicy="no-referrer"
                      className="w-6 h-6 rounded-full object-cover object-top"
                    />
                    <span className="text-[12px] text-[#6B7280]">{lesson.teacher}</span>
                    {lesson.cached && (
                      <span className="text-[11px] text-[#2E74FF] ml-auto">已缓存</span>
                    )}
                  </div>

                  {/* Bottom Meta Row (1:1 matching image_7d4e46e3.png: 348 | 4.9分 | 暂无讲义 | 标记) */}
                  <div className="pt-2.5 border-t border-slate-100 flex items-center gap-4 text-[12px] text-[#6B7280] tabular-nums">
                    <button
                      type="button"
                      onClick={() => showToast(`共 ${lesson.comments} 条学员评价`)}
                      className="inline-flex items-center gap-1 cursor-pointer active:opacity-65"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-[#8E96A4]" />
                      <span>{lesson.comments}</span>
                    </button>

                    <span className="text-[#4B5563] font-medium">{lesson.rating}</span>

                    <span className="inline-flex items-center gap-1 text-[#9CA3AF]">
                      <Download className="w-3.5 h-3.5" />
                      <span>{lesson.handout ?? '暂无讲义'}</span>
                    </span>

                    <button
                      type="button"
                      onClick={() => setSubView('bookmarks')}
                      className="inline-flex items-center gap-1 text-[#4B5563] cursor-pointer active:text-[#2E74FF]"
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                      <span>标记</span>
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="bg-white rounded-[16px] py-12 flex flex-col items-center justify-center">
                <img
                  src={emptyMarkSrc}
                  alt="暂无匹配课时"
                  referrerPolicy="no-referrer"
                  draggable={false}
                  className="w-[94px] h-[94px] object-contain opacity-85 select-none"
                />
                <span className="mt-2 text-[13px] text-[#9CA3AF]">当前筛选暂无匹配课时</span>
              </div>
            )}
          </div>

          {/* 1:1 Filter Dropdown Drawer (image_7d4e46e3.png) */}
          <div
            aria-hidden={!showFilterDrawer}
            onClick={() => setShowFilterDrawer(false)}
            className={`absolute inset-0 z-40 transition-colors duration-250 ${
              showFilterDrawer ? 'bg-black/52 pointer-events-auto' : 'bg-black/0 pointer-events-none'
            }`}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className={`absolute inset-x-0 top-0 bg-white rounded-b-[16px] shadow-[0_14px_34px_rgba(15,23,42,0.16)] transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                showFilterDrawer
                  ? 'translate-y-0 opacity-100 pointer-events-auto'
                  : '-translate-y-4 opacity-0 pointer-events-none'
              }`}
            >
              <div className="px-4 pt-3.5 pb-5 space-y-5">
                {/* Section 1: 状态 */}
                <div>
                  <div className="text-[13.5px] font-semibold text-[#1A1D24] mb-2.5">状态</div>
                  <div className="grid grid-cols-3 gap-2.5">
                    {STATUS_FILTER_OPTIONS.map((opt) => {
                      const available = availableStatuses.has(opt);
                      const selected = draftStatus === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={!available}
                          onClick={() => setDraftStatus(opt)}
                          className={`h-[34px] rounded-[6px] text-[13px] transition-colors ${
                            selected
                              ? 'bg-[#EEF4FF] text-[#2E74FF] border border-[#C6DBFF] font-medium cursor-pointer'
                              : available
                              ? 'bg-white text-[#374151] border border-[#E5E7EB] font-normal cursor-pointer active:bg-slate-50'
                              : 'bg-[#F5F6F8] text-[#C2C8D1] border border-transparent font-normal cursor-not-allowed'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Section 2: 科目 */}
                <div>
                  <div className="text-[13.5px] font-semibold text-[#1A1D24] mb-2.5">科目</div>
                  <div className="grid grid-cols-3 gap-2.5">
                    {SUBJECT_FILTER_OPTIONS.map((opt) => {
                      const selected = draftSubject === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setDraftSubject(opt)}
                          className={`h-[34px] rounded-[6px] text-[13px] cursor-pointer transition-colors ${
                            selected
                              ? 'bg-[#EEF4FF] text-[#2E74FF] border border-[#C6DBFF] font-medium'
                              : 'bg-white text-[#374151] border border-[#E5E7EB] font-normal active:bg-slate-50'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Section 3: 老师 */}
                <div>
                  <div className="text-[13.5px] font-semibold text-[#1A1D24] mb-2.5">老师</div>
                  <div className="grid grid-cols-3 gap-2.5">
                    {TEACHER_FILTER_OPTIONS.map((opt) => {
                      const selected = draftTeacher === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setDraftTeacher(opt)}
                          className={`h-[34px] rounded-[6px] text-[13px] cursor-pointer transition-colors ${
                            selected
                              ? 'bg-[#EEF4FF] text-[#2E74FF] border border-[#C6DBFF] font-medium'
                              : 'bg-white text-[#374151] border border-[#E5E7EB] font-normal active:bg-slate-50'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Bottom Reset & Confirm Buttons (matching image_7d4e46e3.png exact proportion) */}
              <div className="px-4 py-3 border-t border-slate-100 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setDraftStatus('全部');
                    setDraftSubject('全部');
                    setDraftTeacher('全部');
                  }}
                  className="w-[34%] h-[40px] rounded-full bg-white border border-[#E5E7EB] text-[#6B7280] text-[14.5px] font-medium cursor-pointer active:bg-slate-50"
                >
                  重置
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStatusFilter(draftStatus);
                    setSubjectFilter(draftSubject);
                    setTeacherFilter(draftTeacher);
                    setShowFilterDrawer(false);
                  }}
                  className="flex-1 h-[40px] rounded-full bg-gradient-to-r from-[#3A84FF] to-[#2463EB] text-white text-[14.5px] font-semibold cursor-pointer active:opacity-90"
                >
                  确定
                </button>
              </div>
            </div>
          </div>
        </div>

        {toastMsg && (
          <div className="pointer-events-none absolute bottom-10 left-1/2 -translate-x-1/2 z-[80] px-4 py-2 rounded-full bg-[#1A1D24]/88 text-white text-[12.5px] whitespace-nowrap shadow-lg">
            {toastMsg}
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // MAIN VIEW: 我的课程 (1:1 of image_eb01a563.png & image_c18210c7.png)
  // =========================================================================
  return (
    <div className="absolute inset-0 z-[65] bg-[#F5F7FA] flex flex-col overflow-hidden animate-fade-scale">
      {/* Native iOS Status Bar (Apple HIG 54px) */}
      <div className="bg-white shrink-0 h-[54px]">
        <StatusBar time="9:41" />
      </div>

      {/* Row 1: Header Bar (Fixed 46px height for crisp spotlight alignment) */}
      <div className="h-[46px] bg-white px-3 flex items-center justify-between shrink-0">
        {showSearchBar ? (
          <div className="flex-1 flex items-center gap-2">
            <div className="flex-1 h-[34px] rounded-full bg-[#F3F5F9] px-3 flex items-center gap-1.5">
              <Search className="w-4 h-4 text-[#9CA3AF] shrink-0" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜索我的课程、老师..."
                className="flex-1 min-w-0 bg-transparent text-[13px] text-[#1A1D24] outline-none placeholder:text-[#9CA3AF]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="w-4 h-4 rounded-full bg-slate-300 text-white flex items-center justify-center cursor-pointer"
                  aria-label="清空搜索"
                >
                  <X className="w-2.5 h-2.5" />
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                setShowSearchBar(false);
                setSearchQuery('');
              }}
              className="text-[13.5px] text-[#6B7280] font-medium px-1 cursor-pointer"
            >
              取消
            </button>
          </div>
        ) : (
          <>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center text-[#1A1D24] cursor-pointer active:opacity-60"
              aria-label="返回课程页"
            >
              <ChevronLeft className="w-[22px] h-[22px] stroke-[1.8]" />
            </button>

            <h1 className="text-[17px] font-semibold text-[#1A1D24]">我的课程</h1>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setShowSearchBar(true)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#1A1D24] cursor-pointer active:bg-slate-100"
                aria-label="搜索我的课程"
              >
                <Search className="w-[19px] h-[19px] stroke-[1.85]" />
              </button>

              <button
                type="button"
                data-guide-target="my-courses-hidden-eye"
                onClick={() => setSubView('hidden')}
                className="relative w-8 h-8 rounded-full flex items-center justify-center text-[#1A1D24] cursor-pointer active:bg-slate-100"
                aria-label="查看隐藏课程"
              >
                <EyeOff className="w-[19px] h-[19px] stroke-[1.85]" />
                {hiddenCourses.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#2E74FF]" />
                )}
              </button>
            </div>
          </>
        )}
      </div>

      {/* Row 2: Category Tabs (Unified with DiscoverTab typography & gliding indicator) */}
      <UnifiedTabBar
        tabs={MY_COURSE_CATEGORIES}
        activeId={category}
        onChange={(cat) => {
          setCategory(cat);
          setSwipedCourseId(null);
        }}
        className="bg-white border-b border-slate-100/70 shrink-0"
      />

      {/* Row 3: 课程日历 Entry Bar (Fixed 48px height, 1:1 of image_eb01a563.png) */}
      <button
        type="button"
        onClick={() => setSubView('calendar')}
        className="h-[48px] bg-white rounded-b-[14px] px-4 flex items-center justify-between shrink-0 shadow-[0_2px_10px_rgba(15,23,42,0.025)] cursor-pointer active:bg-slate-50/70 transition-colors"
      >
        <div className="flex items-center gap-2.5">
          <CalendarBadgeIcon />
          <span className="text-[14.5px] font-medium text-[#222834]">课程日历</span>
        </div>
        <ChevronRight className="w-[17px] h-[17px] text-[#B4BCC8]" />
      </button>

      {/* Course Cards Area */}
      <div
        onClick={() => {
          if (swipedCourseId) setSwipedCourseId(null);
        }}
        className="flex-1 overflow-y-auto px-3.5 pt-[12px] pb-8 space-y-3"
      >
        {visibleCourses.length > 0 ? (
          visibleCourses.map((course) => {
            const isSwiped = swipedCourseId === course.id;
            return (
              <div
                key={course.id}
                className="relative rounded-[12px] bg-[#F7F9FC] overflow-hidden select-none"
              >
                {/* Underlying Right Swipe Actions (White EyeOff + Solid Blue Pin) */}
                <div className="absolute inset-y-0 right-0 w-[136px] flex items-center justify-center gap-4 pr-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleHideCourse(course.id);
                    }}
                    className="w-[42px] h-[42px] rounded-full bg-white shadow-[0_4px_14px_rgba(15,23,42,0.08)] flex items-center justify-center text-[#2E74FF] cursor-pointer active:scale-95 transition-transform"
                    aria-label="隐藏课程"
                  >
                    <EyeOff className="w-[18px] h-[18px] stroke-[2]" />
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      togglePinCourse(course.id);
                    }}
                    className="w-[42px] h-[42px] rounded-full bg-[#2E74FF] shadow-[0_6px_16px_rgba(46,116,255,0.34)] flex items-center justify-center text-white cursor-pointer active:scale-95 transition-transform"
                    aria-label={course.pinned ? '取消置顶' : '置顶课程'}
                  >
                    <ArrowUpToLine className="w-[18px] h-[18px] stroke-[2.2]" />
                  </button>
                </div>

                {/* Foreground Course Card (1:1 of image_eb01a563.png) */}
                <div
                  onTouchStart={(e) => {
                    const t = e.touches[0];
                    if (t) startCardSwipe(course.id, t.clientX, t.clientY);
                  }}
                  onTouchEnd={(e) => {
                    const t = e.changedTouches[0];
                    if (t) endCardSwipe(course.id, t.clientX, t.clientY);
                  }}
                  onMouseDown={(e) => startCardSwipe(course.id, e.clientX, e.clientY)}
                  onMouseUp={(e) => endCardSwipe(course.id, e.clientX, e.clientY)}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (dragRef.current.moved) {
                      dragRef.current.moved = false;
                      return;
                    }
                    if (isSwiped) {
                      setSwipedCourseId(null);
                      return;
                    }
                    setSelectedCourseId(course.id);
                    setSubView('detail');
                  }}
                  className={`relative z-10 bg-white rounded-[12px] px-4 pt-4 pb-3.5 cursor-pointer transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isSwiped ? '-translate-x-[136px]' : 'translate-x-0'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-[16px] font-bold text-[#1A1D24] leading-snug">
                      {course.title}
                    </h2>
                    {course.pinned && (
                      <span className="shrink-0 px-2 py-0.5 rounded-full bg-[#EEF4FF] text-[#2E74FF] text-[10.5px] font-semibold">
                        已置顶
                      </span>
                    )}
                  </div>

                  <div className="mt-1.5 text-[12.5px] text-[#8E96A4] tabular-nums">
                    {course.dateRange} · {course.lessonCountText}
                  </div>

                  <div className="mt-3.5 inline-flex flex-col items-center">
                    <div className="w-[38px] h-[38px] rounded-full overflow-hidden bg-[#DDF0FF]">
                      <img
                        src={course.teacherAvatar}
                        alt={course.teacherName}
                        referrerPolicy="no-referrer"
                        draggable={false}
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                    <span className="mt-1 text-[11.5px] text-[#8E96A4]">
                      {course.teacherName}
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="h-[320px] flex flex-col items-center justify-center">
            <img
              src={emptyMarkSrc}
              alt="暂无课程"
              referrerPolicy="no-referrer"
              draggable={false}
              className="w-[104px] h-[104px] object-contain opacity-90 select-none"
            />
            <span className="mt-2 text-[13.5px] text-[#9CA3AF]">暂无内容</span>
          </div>
        )}
      </div>

      {/* =====================================================================
          ONE-TIME GUIDE STEP 1: Swipe-left coachmark (1:1 of image_c18210c7.png)
          ===================================================================== */}
      {guideStep === 'swipe' && (
        <div
          role="dialog"
          aria-label="左滑操作引导"
          onClick={() => setGuideStep('hidden_eye')}
          className="absolute inset-0 z-[75] bg-black/52 select-none cursor-pointer animate-fade-scale"
        >
          {/* Spotlighted Pre-Swiped First Course Card (aligned pixel-exact at top 200px = 54 + 46 + 40 + 48 + 12) */}
          <div className="absolute inset-x-0 top-[200px] bg-[#F7F9FC] rounded-[14px] overflow-hidden shadow-[0_12px_32px_rgba(0,0,0,0.22)]">
            <div className="relative h-[126px] flex items-center">
              {/* Left Swiped White Card Portion */}
              <div className="w-[65%] h-full bg-white rounded-r-[12px] py-4 pr-4 pl-0 -ml-10 flex flex-col justify-start">
                <div className="pl-10 text-[16px] font-bold text-[#1A1D24] whitespace-nowrap">
                  急救包
                </div>
                <div className="pl-10 mt-1.5 text-[12.5px] text-[#8E96A4] tabular-nums whitespace-nowrap">
                  .16 · 1课时
                </div>
              </div>

              {/* Right Revealed Circular Buttons */}
              <div className="flex-1 flex items-center justify-center gap-5 pr-2">
                <div className="w-[42px] h-[42px] rounded-full bg-white shadow-[0_4px_14px_rgba(15,23,42,0.08)] flex items-center justify-center text-[#2E74FF]">
                  <EyeOff className="w-[18px] h-[18px] stroke-[2]" />
                </div>
                <div className="w-[42px] h-[42px] rounded-full bg-[#2E74FF] shadow-[0_6px_16px_rgba(46,116,255,0.36)] flex items-center justify-center text-white">
                  <ArrowUpToLine className="w-[18px] h-[18px] stroke-[2.2]" />
                </div>
              </div>
            </div>
          </div>

          {/* Vertical White Dotted Connector Line */}
          <div className="absolute left-1/2 -translate-x-1/2 top-[333px] flex flex-col items-center gap-[5.5px] pointer-events-none">
            {[0, 1, 2, 3, 4, 5].map((dot) => (
              <span
                key={dot}
                className="w-[3.5px] h-[3.5px] rounded-full bg-white/95 shadow-[0_1px_2px_rgba(0,0,0,0.25)]"
              />
            ))}
          </div>

          {/* Floating Blue Gradient Bubble + Home-Style 3D Frosted Glass Illustration */}
          <div className="absolute left-1/2 -translate-x-1/2 top-[390px] w-fit max-w-[calc(100%-32px)]">
            <div className="relative flex items-center pl-[74px] pr-5 h-[44px] rounded-[14px] bg-gradient-to-r from-[#5B95FF] via-[#598EFF] to-[#6B9EFF] border border-white/35 shadow-[0_10px_24px_rgba(29,78,216,0.36),inset_0_1.5px_1px_rgba(255,255,255,0.45)]">
              <img
                src={swipeGuideSrc}
                alt="向左滑动引导插图"
                referrerPolicy="no-referrer"
                draggable={false}
                className="absolute -left-[22px] -top-[22px] w-[86px] h-[86px] object-contain pointer-events-none select-none drop-shadow-[0_8px_14px_rgba(18,52,140,0.32)]"
              />
              <p className="text-white text-[13.5px] font-medium leading-none tracking-[0.01em] whitespace-nowrap">
                「向左滑动」可置顶或隐藏课程
              </p>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          ONE-TIME GUIDE STEP 2: Top-right EyeOff coachmark (matches home guide!)
          ===================================================================== */}
      {guideStep === 'hidden_eye' && (
        <div
          role="dialog"
          aria-label="隐藏课程入口引导"
          onClick={finishGuide}
          className="absolute inset-0 z-[75] bg-black/48 select-none cursor-pointer animate-fade-scale"
        >
          {/* 1. Highlighted Top-Right White Circular Spotlight over EyeOff icon (top 57px = 54 + 3) */}
          <button
            type="button"
            aria-label="查看隐藏的课程"
            onClick={(e) => {
              e.stopPropagation();
              finishGuide();
              setSubView('hidden');
            }}
            className="absolute top-[57px] right-[8px] w-[40px] h-[40px] rounded-full bg-white flex items-center justify-center text-[#1A1D24] shadow-[0_0_0_4px_rgba(255,255,255,0.22),0_4px_16px_rgba(0,0,0,0.22)] active:scale-95 transition-transform cursor-pointer"
          >
            <EyeOff className="w-[19px] h-[19px] stroke-[1.85]" />
          </button>

          {/* 2. Vertical White Dotted Connector Line (matching PracticeGuideOverlay) */}
          <div className="absolute right-[26px] top-[102px] flex flex-col items-center gap-[5.5px] pointer-events-none">
            {[0, 1, 2, 3, 4].map((dot) => (
              <span
                key={dot}
                className="w-[3.5px] h-[3.5px] rounded-full bg-white/95 shadow-[0_1px_2px_rgba(0,0,0,0.25)]"
              />
            ))}
          </div>

          {/* 3. Floating Blue Gradient Bubble + Home-Style 3D Frosted Glass Eye Illustration */}
          <div
            onClick={(e) => {
              e.stopPropagation();
              finishGuide();
            }}
            className="absolute top-[148px] right-[12px] w-fit max-w-[calc(100%-44px)]"
          >
            <div className="relative flex items-center pl-[68px] pr-4 h-[40px] rounded-[14px] bg-gradient-to-r from-[#5B95FF] via-[#598EFF] to-[#6B9EFF] border border-white/35 shadow-[0_10px_24px_rgba(29,78,216,0.36),inset_0_1.5px_1px_rgba(255,255,255,0.45)]">
              <img
                src={hiddenEyeGuideSrc}
                alt="隐藏课程引导插图"
                referrerPolicy="no-referrer"
                draggable={false}
                className="absolute -left-[22px] -top-[20px] w-[80px] h-[80px] object-contain pointer-events-none select-none drop-shadow-[0_8px_14px_rgba(18,52,140,0.32)]"
              />
              <p className="text-white text-[13px] font-medium leading-none tracking-[0.01em] whitespace-nowrap">
                隐藏的课程可以在此处查看
              </p>
            </div>
          </div>
        </div>
      )}

      {toastMsg && (
        <div className="pointer-events-none absolute bottom-10 left-1/2 -translate-x-1/2 z-[80] px-4 py-2 rounded-full bg-[#1A1D24]/88 text-white text-[12.5px] whitespace-nowrap shadow-lg">
          {toastMsg}
        </div>
      )}
    </div>
  );
};
