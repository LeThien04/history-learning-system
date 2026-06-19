"use client";

import { Suspense } from "react";
import { useEffect, useState, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import LessonCard from "@/components/LessonCard";
import { fetchLessons } from "@/lib/api";
import { Lesson } from "@/types";
import { Search, BookOpen, CheckCircle, Filter } from "lucide-react";

const PERIODS = [
  { key: "all", label: "Tất cả" },
  { key: "1945-1954", label: "Kháng chiến chống Pháp (1945–1954)" },
  { key: "1954-1975", label: "Kháng chiến chống Mỹ (1954–1975)" },
];

export default function LessonsPage() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <LessonsContent />
    </Suspense>
  );
}

function LessonsContent() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [fetching, setFetching] = useState(true);
  const [search, setSearch] = useState("");
  const [period, setPeriod] = useState(params.get("period") || "all");
  const [statusFilter, setStatusFilter] = useState<"all" | "done" | "todo">(
    "all",
  );

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  useEffect(() => {
    if (user) {
      fetchLessons()
        .then((r) => setLessons(r.data))
        .finally(() => setFetching(false));
    }
  }, [user]);

  const filtered = useMemo(() => {
    return lessons.filter((l) => {
      if (period !== "all" && l.period !== period) return false;
      if (statusFilter === "done" && !l.progress?.isCompleted) return false;
      if (statusFilter === "todo" && l.progress?.isCompleted) return false;
      if (search && !l.title.toLowerCase().includes(search.toLowerCase()))
        return false;
      return true;
    });
  }, [lessons, period, statusFilter, search]);

  const grouped = useMemo(() => {
    const g: Record<string, Lesson[]> = {};
    filtered.forEach((l) => {
      const key = l.topic?.name || l.period;
      if (!g[key]) g[key] = [];
      g[key].push(l);
    });
    return g;
  }, [filtered]);

  const total = lessons.length;
  const done = lessons.filter((l) => l.progress?.isCompleted).length;

  if (loading || !user) return <LoadingScreen />;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* Header */}
      <div className="hist-banner">
        <div className="hist-banner-grid" />
        <div className="absolute right-0 top-0 h-full w-1/3 opacity-10 pointer-events-none select-none flex items-center justify-center text-[12rem] font-bold text-amber-200">
          ★
        </div>

        <div className="relative max-w-7xl mx-auto px-4 py-10">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-amber-300 text-sm">★</span>
            <span className="text-amber-200 text-xs tracking-widest uppercase font-medium">
              Chương trình học
            </span>
          </div>
          <h1 className="font-playfair text-3xl md:text-4xl font-bold text-amber-50 mb-1">
            Bài học lịch sử
          </h1>
          <p className="text-amber-100/80 font-lora italic text-sm mb-6">
            Giai đoạn 1945 – 1975
          </p>

          {/* Progress overview */}
          <div className="flex flex-wrap gap-4 mb-6">
            <div
              className="flex items-center gap-2 px-4 py-2 rounded-xl"
              style={{
                background: "rgba(255, 250, 236, 0.15)",
                border: "1px solid rgba(252, 211, 77, 0.4)",
                backdropFilter: "blur(4px)",
              }}
            >
              <BookOpen size={16} className="text-amber-200" />
              <span className="text-amber-50 text-sm font-semibold">
                {total} bài học
              </span>
            </div>
            <div
              className="flex items-center gap-2 px-4 py-2 rounded-xl"
              style={{
                background: "rgba(34, 197, 94, 0.18)",
                border: "1px solid rgba(134, 239, 172, 0.45)",
                backdropFilter: "blur(4px)",
              }}
            >
              <CheckCircle size={16} className="text-emerald-200" />
              <span className="text-emerald-50 text-sm font-semibold">
                {done}/{total} hoàn thành
              </span>
            </div>
          </div>

          {/* Search + filters */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-amber-200/70"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm kiếm bài học..."
                className="input-hist-dark with-left-icon"
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              {(["all", "todo", "done"] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold transition-all ${statusFilter === s ? "bg-amber-200 text-red-900 border-amber-300" : "text-amber-100 hover:text-amber-50 hover:bg-red-900/40"}`}
                  style={{
                    border:
                      statusFilter === s
                        ? "1px solid #FCD34D"
                        : "1px solid rgba(252, 211, 77, 0.3)",
                    background:
                      statusFilter === s
                        ? undefined
                        : "rgba(255, 250, 236, 0.08)",
                  }}
                >
                  {{ all: "Tất cả", todo: "Chưa học", done: "Đã học" }[s]}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8 flex-1 w-full">
        {/* Period tabs */}
        <div className="flex flex-wrap gap-2 mb-8">
          {PERIODS.map((p) => (
            <button
              key={p.key}
              onClick={() => setPeriod(p.key)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                period === p.key
                  ? "text-amber-50 shadow-sm"
                  : "text-stone-600 hover:text-red-800"
              }`}
              style={{
                background:
                  period === p.key
                    ? "linear-gradient(135deg, #B91C1C, #991B1B)"
                    : "#FFFAEC",
                border:
                  period === p.key
                    ? "1px solid #FCD34D"
                    : "1px solid rgba(180, 83, 9, 0.25)",
              }}
            >
              <Filter size={11} />
              {p.label}
            </button>
          ))}
        </div>

        {fetching ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="h-44 rounded-xl animate-pulse"
                style={{ background: "rgba(180, 83, 9, 0.1)" }}
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-5xl mb-4 text-amber-700/40">★</div>
            <p className="text-red-900 font-playfair text-lg">
              Không tìm thấy bài học
            </p>
            <p className="text-stone-500 text-sm mt-1">
              Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm
            </p>
          </div>
        ) : (
          <div className="space-y-10">
            {Object.entries(grouped).map(([group, groupLessons]) => (
              <section key={group}>
                {/* Group header */}
                <div className="flex items-center gap-3 mb-5">
                  <div className="h-5 w-1 rounded-full bg-red-700" />
                  <h2 className="font-vietnam font-bold text-red-900 text-xl">
                    {group}
                  </h2>
                  <span className="text-stone-500 text-sm">
                    ({groupLessons.length} bài)
                  </span>
                  <div
                    className="flex-1 h-px"
                    style={{
                      background:
                        "linear-gradient(to right, rgba(180, 83, 9, 0.4), transparent)",
                    }}
                  />
                </div>

                {/* Timeline layout */}
                <div className="relative pl-10 md:pl-12">
                  {/* Vertical line */}
                  <div
                    className="absolute left-3 top-3 bottom-3 w-px"
                    style={{
                      background:
                        "linear-gradient(to bottom, #D97706, rgba(180, 83, 9, 0.15))",
                    }}
                  />

                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-6">
                    {groupLessons.map((lesson, i) => (
                      <div key={lesson.id} className="relative">
                        <LessonCard lesson={lesson} index={i} />
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            ))}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}

function LoadingScreen() {
  return (
    <div
      className="min-h-screen flex items-center justify-center"
      style={{ background: "#FBF4E2" }}
    >
      <div className="text-center">
        <div className="text-5xl animate-pulse mb-4 text-red-700">★</div>
        <p className="text-red-900 font-playfair">Đang tải bài học...</p>
      </div>
    </div>
  );
}
