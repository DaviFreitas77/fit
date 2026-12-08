"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { dateKey, formatDate, type Meal } from "@/lib/nutrition";
import { themeColors } from "@/lib/theme";
import { MealListSkeleton } from "@/components/meal/MealListSkeleton";
import {
  BsArrowLeftShort,
  BsArrowRightShort,
  BsDropletFill,
  BsLockFill,
} from "react-icons/bs";
import { FaRegUser } from "react-icons/fa";
import { AnimatePresence, motion } from "motion/react";

type WeekDay = { key: string; today: boolean; short: string; number: number };

type Props = {
  profileName: string;
  greeting: string;
  selectedDateObject: Date;
  weekDays: WeekDay[];
  previousWeekDays: WeekDay[];
  selectedDate: string;
  onShiftWeek: (offset: number) => void;
  onSelectDate: (key: string) => void;
  onOpenProfile: () => void;
  remaining: number;
  weeklyDifference: number;
  weeklyDaysCount: number;
  weeklySummaryLocked: boolean;
  target: number;
  waterGoalMl: number;
  totals: { calories: number; protein: number; carbs: number; fat: number };
  progress: number;
  maintenance: number;
  bmr: number;
  macroTargets: { protein: number; carbs: number; fat: number };
  meals: Meal[];
  mealsLoading: boolean;
  onOpenMeal: () => void;
  onRemoveMeal: (id: string) => void;
  setSelectedWeek: (value: "weekRange" | "previous") => void;
  selectedWeek: string;
};

export function Dashboard(props: Props) {
  const [bmrInfoOpen, setBmrInfoOpen] = useState(false);
  const [maintenanceInfoOpen, setMaintenanceInfoOpen] = useState(false);
  const [weeklyInfoOpen, setWeeklyInfoOpen] = useState(false);
  const [waterInfoOpen, setWaterInfoOpen] = useState(false);
  const [selectedMeal, setSelectedMeal] = useState<Meal | null>(null);
  const bmrInfoRef = useRef<HTMLDivElement>(null);
  const maintenanceInfoRef = useRef<HTMLDivElement>(null);
  const weeklyInfoRef = useRef<HTMLDivElement>(null);
  const today = dateKey(new Date());

  useEffect(() => {
    if (!bmrInfoOpen && !maintenanceInfoOpen && !weeklyInfoOpen) return;

    function closeOnOutsideClick(event: MouseEvent) {
      if (!bmrInfoRef.current?.contains(event.target as Node)) {
        setBmrInfoOpen(false);
      }
      if (!maintenanceInfoRef.current?.contains(event.target as Node)) {
        setMaintenanceInfoOpen(false);
      }
      if (!weeklyInfoRef.current?.contains(event.target as Node)) {
        setWeeklyInfoOpen(false);
      }
    }

    document.addEventListener("mousedown", closeOnOutsideClick);
    return () => document.removeEventListener("mousedown", closeOnOutsideClick);
  }, [bmrInfoOpen, maintenanceInfoOpen, weeklyInfoOpen]);

  const {
    profileName,
    greeting,
    selectedDateObject,
    weekDays,
    selectedDate,
    onShiftWeek,
    onSelectDate,
    onOpenProfile,
    remaining,
    weeklyDifference,
    weeklyDaysCount,
    weeklySummaryLocked,
    target,
    waterGoalMl,
    totals,
    progress,
    maintenance,
    bmr,
    macroTargets,
    meals,
    mealsLoading,
    previousWeekDays,
    onOpenMeal,
    onRemoveMeal,
    setSelectedWeek,
    selectedWeek,
  } = props;
  const lastDay = weekDays[weekDays.length - 1];
  const weeklySummaryAvailable = today === lastDay?.key;

  const ring = {
    background: `conic-gradient(${themeColors.brand} ${progress * 3.6}deg, ${themeColors.line} 0deg)`,
  };

  const displayedWeeklyDifference = weeklySummaryLocked
    ? 2450
    : weeklyDifference;
  const displayedWeeklyDaysCount = weeklySummaryLocked ? 4 : weeklyDaysCount;

  return (
    <motion.main
      className="min-h-[100dvh] bg-[#f2f5f1] md:grid md:grid-cols-[220px_minmax(0,1fr)] xl:grid-cols-[250px_minmax(0,1fr)]"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
    >
      <aside className="sticky top-0 hidden h-screen flex-col border-r border-line bg-card px-[18px] py-7 md:flex">
        <div className="flex items-center gap-2.5 text-sm font-black">
          <div
            className="grid size-[38px] place-items-center rounded-[11px] bg-ink"
            aria-hidden="true"
          >
            <svg
              className="w-5 fill-none stroke-white"
              viewBox="0 0 24 24"
              strokeWidth="1.8"
            >
              <path d="M7 20V9m5 11V4m5 16v-7M3 20h18" />
            </svg>
          </div>
          <span>Nutrição diária</span>
        </div>
        <nav className="mt-[42px] grid gap-[5px]" aria-label="Navegação">
          <button
            className="flex h-11 items-center gap-2.5 rounded-[10px] bg-brand-soft px-3 text-left text-[13px] font-extrabold text-brand-dark"
            type="button"
          >
            <span>●</span> Hoje
          </button>
          <button
            className="flex h-11 items-center gap-2.5 rounded-[10px] text-left px-3 text-[13px] font-extrabold text-muted"
            type="button"
            onClick={onOpenProfile}
          >
            <span>◷</span> Meu perfil
          </button>
        </nav>
        <div className="mt-auto grid gap-[5px] rounded-[14px] bg-ink p-4 text-white">
          <span className="text-[10px] text-muted">Meta atual</span>
          <strong className="text-[19px]">
            {target.toLocaleString("pt-BR")} kcal
          </strong>
        </div>
      </aside>

      <section className="min-h-screen px-4 pb-24 pt-6  md:max-w-[1180px] md:px-10 md:pb-12 md:pt-9 xl:px-14">
        <header className="flex items-start justify-between gap-3">
          <div>
            <h1 className="mb-[5px] text-xs font-black capitalize  text-brand">
              {formatDate(selectedDateObject)}
            </h1>
            <p className="m-0 text-xl font-black tracking-[-0.04em] capitalize">
              {greeting}
              {profileName ? `, ${profileName}` : ""}
            </p>
          </div>
          <button
            className="min-h-10 shrink-0 rounded-xl border border-line bg-paper px-3 text-xs font-extrabold text-ink"
            type="button"
            onClick={onOpenProfile}
          >
            <FaRegUser size={16} />
          </button>
        </header>

        <div className="my-[18px] grid grid-cols-[32px_minmax(0,1fr)_32px] items-center gap-[6px]">
          <button
            type="button"
            className="size-8 h-14 flex items-center justify-center rounded-[10px] border border-line bg-paper text-sm font-extrabold disabled:cursor-not-allowed disabled:opacity-40"
            onClick={() => onShiftWeek(-7)}
            aria-label="Semana anterior"
          >
            <BsArrowLeftShort size={20} />
          </button>
          <div
            className="grid grid-cols-7 gap-[3px]"
            aria-label="Dias da semana"
          >
            {weekDays.map((day) => (
              <button
                type="button"
                key={day.key}
                className={`grid min-w-[34px] h-14 place-items-center content-center gap-1  border text-muted ${selectedDate === day.key ? "border-none text-brand-dark" : "border-transparent"}`}
                onClick={() => onSelectDate(day.key)}
                aria-label={`Selecionar ${day.short}, dia ${day.number}`}
                aria-pressed={selectedDate === day.key}
                aria-current={day.today ? "date" : undefined}
              >
                <span className="text-[9px] font-extrabold capitalize">
                  {day.short}
                </span>
                <strong
                  className={`grid size-7 place-items-center rounded-sm text-xs ${selectedDate === day.key ? "bg-brand-dark text-white" : day.today ? "text-brand-dark" : "text-ink"}`}
                >
                  {day.number}
                </strong>
              </button>
            ))}
          </div>
          <button
            type="button"
            className="size-8 flex items-center justify-center h-14 rounded-[10px] border border-line bg-paper text-sm font-extrabold disabled:cursor-not-allowed disabled:opacity-40"
            onClick={() => onShiftWeek(7)}
            aria-label="Próxima semana"
          >
            <BsArrowRightShort size={20} />
          </button>
        </div>

        <div className="grid gap-3 md:grid-cols-[minmax(280px,1.3fr)_minmax(220px,.7fr)] xl:grid-cols-[1.25fr_.75fr]">
          <section className="overflow-hidden rounded-2xl border border-line bg-gradient-to-br from-card to-brand-soft/40 p-6 px-5">
            <div className="flex min-h-[118px] items-center justify-between gap-4">
              <div>
                <p className="mb-2 text-xs font-bold text-muted">
                  Calorias restantes
                </p>
                <strong className="block text-[clamp(38px,12vw,58px)] leading-[0.95] tracking-[-0.07em]">
                  {mealsLoading ? (
                    <span className="inline-block h-12 w-28 animate-pulse rounded-lg bg-line align-middle" />
                  ) : (
                    remaining.toLocaleString("pt-BR")
                  )}
                </strong>
                <span className="mt-2.5 block text-xs text-muted">
                  de {target.toLocaleString("pt-BR")} kcal
                </span>
              </div>
              <div
                className="grid size-[118px] shrink-0 place-items-center rounded-full"
                style={ring}
              >
                <div className="grid size-[92px] place-content-center rounded-full bg-card text-center">
                  <strong className="text-xl">
                    {mealsLoading ? (
                      <span className="mx-auto block h-6 w-12 animate-pulse rounded bg-line" />
                    ) : (
                      totals.calories
                    )}
                  </strong>
                  <span className="text-[9px] text-muted">consumidas</span>
                </div>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-3 border-t border-line pt-4">
              {[
                {
                  label: "Proteína",
                  total: totals.protein,
                  target: macroTargets.protein,
                  color: "bg-brand",
                },
                {
                  label: "Carbos",
                  total: totals.carbs,
                  target: macroTargets.carbs,
                  color: "bg-carbs",
                },
                {
                  label: "Gorduras",
                  total: totals.fat,
                  target: macroTargets.fat,
                  color: "bg-fat",
                },
              ].map((macro) => (
                <div className="min-w-0" key={macro.label}>
                  <div className="mb-2 h-1 rounded-full bg-line">
                    {!mealsLoading && (
                      <div
                        className={`h-full rounded-full ${macro.color}`}
                        style={{
                          width: `${Math.min((macro.total / macro.target) * 100, 100)}%`,
                        }}
                      />
                    )}
                  </div>
                  <span className="block truncate text-[10px] font-extrabold text-muted">
                    {macro.label}
                  </span>
                  <strong className="mt-0.5 block text-xs">
                    {mealsLoading ? (
                      <span className="inline-block h-3 w-16 animate-pulse rounded bg-line align-middle" />
                    ) : (
                      <>
                        {macro.total}g
                        <span className="font-normal text-muted">
                          /{macro.target}g
                        </span>
                      </>
                    )}
                  </strong>
                </div>
              ))}
            </div>
          </section>

          <section className="grid min-h-[92px] grid-cols-[1fr_1px_1fr] items-center rounded-2xl border border-border bg-card px-[18px] py-[14px] xl:grid-cols-1 xl:grid-rows-[1fr_1fr]">
            <div ref={maintenanceInfoRef} className="relative">
              <div className="mb-[5px] flex items-center gap-1.5">
                <p className="text-[11px] text-muted">Gasto estimado</p>
                <button
                  type="button"
                  className="grid size-[18px] place-items-center rounded-full border border-border bg-card text-[10px] font-black text-muted transition-colors hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30"
                  onClick={() => setMaintenanceInfoOpen((open) => !open)}
                  aria-label="O que é gasto estimado"
                  aria-expanded={maintenanceInfoOpen}
                >
                  !
                </button>
              </div>
              <strong className="text-base">
                {Math.round(maintenance).toLocaleString("pt-BR")} kcal
              </strong>
              {maintenanceInfoOpen && (
                <div
                  role="tooltip"
                  className="absolute bottom-full left-0 z-30 mb-2 w-[220px] rounded-xl border border-border bg-card p-3 text-[11px] leading-[1.55] text-muted shadow-xl"
                >
                  <strong className="mb-1 block text-xs text-primary">
                    Gasto energético diário
                  </strong>
                  Estimativa das calorias que você gasta por dia considerando
                  sua taxa basal e seu nível de atividade.
                </div>
              )}
            </div>
            <div className="h-11 w-px bg-line xl:hidden" />
            <div
              ref={bmrInfoRef}
              className="relative pl-4 xl:border-t xl:border-line xl:pl-0 xl:pt-3"
            >
              <div className="mb-[5px] flex items-center gap-1.5">
                <p className="text-[11px] text-muted">Taxa basal</p>
                <button
                  type="button"
                  className="grid size-[18px] place-items-center rounded-full border border-border bg-card text-[10px] font-black text-muted transition-colors hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30"
                  onClick={() => setBmrInfoOpen((open) => !open)}
                  aria-label="O que é taxa basal"
                  aria-expanded={bmrInfoOpen}
                >
                  !
                </button>
              </div>
              <strong className="text-base">
                {Math.round(bmr).toLocaleString("pt-BR")} kcal
              </strong>
              {bmrInfoOpen && (
                <div
                  role="tooltip"
                  className="absolute bottom-full right-0 z-30 mb-2 w-[220px] rounded-xl border border-border bg-card p-3 text-[11px] leading-[1.55] text-muted shadow-xl xl:left-0 xl:right-auto"
                >
                  <strong className="mb-1 block text-xs text-primary">
                    Taxa metabólica basal
                  </strong>
                  Quantidade estimada de calorias que seu corpo usa em repouso
                  para manter funções essenciais, como respirar e manter a
                  temperatura.
                </div>
              )}
            </div>
          </section>
        </div>

        <section className="mt-[22px]">
          <div className="flex items-center justify-between">
            <h2 className="m-0 text-base font-black">Alimentos registrados</h2>
            <button
              type="button"
              className="border-0 bg-transparent text-xs font-extrabold text-brand-dark"
              onClick={onOpenMeal}
            >
              + Adicionar
            </button>
          </div>
          {mealsLoading ? (
            <MealListSkeleton />
          ) : meals.length === 0 ? (
            <div className="mt-3 grid min-h-[210px] place-items-center content-center rounded-2xl border border-border bg-card text-center">
              <div className="grid size-[42px] place-items-center rounded-full bg-brand-soft text-2xl text-brand-dark">
                ＋
              </div>
              <h3 className="mb-1 mt-3 text-sm">Nenhum alimento registrado</h3>
              <p className="mb-[14px] mt-0 text-xs text-muted">
                Adicione o primeiro item consumido hoje.
              </p>
              <button
                type="button"
                className="min-h-11 rounded-[10px] bg-ink px-4 text-xs font-extrabold text-white"
                onClick={onOpenMeal}
              >
                Registrar alimento
              </button>
            </div>
          ) : (
            <div className="mt-3 grid gap-2">
              {meals.map((meal) => (
                <motion.div
                  className="grid min-h-[76px] cursor-pointer grid-cols-[44px_minmax(0,1fr)_auto_30px] items-center gap-2.5 rounded-2xl border border-line bg-paper p-2.5 md:grid-cols-[44px_1fr_250px_110px_34px]"
                  key={meal.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.3,
                    delay: Math.min(meals.indexOf(meal), 5) * 0.06,
                  }}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedMeal(meal)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      setSelectedMeal(meal);
                    }
                  }}
                >
                  <div className="grid size-11 place-items-center rounded-xl bg-brand-soft font-black text-brand-foreground">
                    {meal.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <strong className="block truncate text-xs">
                      {meal.name}
                    </strong>
                    <span className="mt-1 block text-[10px] text-muted">
                      {meal.category ?? "Refeição"} · {meal.time}
                    </span>
                  </div>
                  <div className="hidden gap-[14px] text-[11px] text-muted md:flex">
                    <span>P {meal.protein}g</span>
                    <span>C {meal.carbs}g</span>
                    <span>G {meal.fat}g</span>
                  </div>
                  <strong className="col-start-3 text-xs md:col-start-auto">
                    {meal.calories} kcal
                  </strong>
                  <button
                    type="button"
                    className="hidden size-[30px] place-items-center rounded-full bg-line text-[18px] text-muted md:grid"
                    onClick={(event) => {
                      event.stopPropagation();
                      onRemoveMeal(meal.id);
                    }}
                    aria-label={`Remover ${meal.name}`}
                  >
                    ×
                  </button>
                </motion.div>
              ))}
            </div>
          )}
        </section>

        <section className="relative mt-8 overflow-hidden rounded-2xl border border-line bg-gradient-to-br from-card to-brand-soft/40 p-5">
          <div
            className={
              weeklySummaryLocked
                ? "pointer-events-none select-none blur-sm"
                : ""
            }
            aria-hidden={weeklySummaryLocked}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="w-full">
                <div ref={weeklyInfoRef} className="relative w-full">
                  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                    <div className="flex min-w-0 items-center gap-1.5">
                      <h2 className="text-base font-black tracking-tight text-ink">
                        Resumo de 7 dias
                      </h2>

                      <button
                        type="button"
                        className="grid size-[18px] place-items-center rounded-full border border-border bg-card text-[10px] font-black text-muted transition-colors hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30"
                        onClick={() => setWeeklyInfoOpen((open) => !open)}
                        aria-label="Como é calculado o resumo de 7 dias"
                        aria-expanded={weeklyInfoOpen}
                      >
                        !
                      </button>
                    </div>
                    <select
                      value={selectedWeek}
                      onChange={(e) =>
                        setSelectedWeek(
                          e.target.value as "weekRange" | "previous",
                        )
                      }
                      aria-label="Selecionar semana do resumo"
                      className="w-full min-w-0 rounded-lg border border-border bg-card px-2.5 py-2 text-xs font-bold text-muted focus:outline-none focus:ring-2 focus:ring-brand/30 sm:w-auto sm:max-w-full"
                    >
                      <option value="weekRange" className="text-xs">
                        Semana atual
                      </option>
                      <option value="previous" className="text-xs">
                        Semana anterior
                      </option>
                    </select>
                  </div>
                  <p className="mt-1 text-[10px] text-muted">
                    {selectedWeek === "previous"
                      ? `${previousWeekDays[6]?.key} – ${previousWeekDays[0]?.key}`
                      : `${weekDays[0]?.key} – ${weekDays[6]?.key}`}
                  </p>
                  {weeklyInfoOpen && (
                    <div
                      role="tooltip"
                      className="absolute left-0 top-full z-30 mt-2 w-[250px] max-w-[calc(100vw-3rem)] rounded-xl border border-border bg-card p-3 text-[11px] leading-[1.55] text-muted shadow-xl"
                    >
                      A semana vai de segunda a domingo. Só entram dias com pelo
                      menos 2 refeições registradas; o saldo acompanha as calorias
                      anotadas em cada dia.
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 divide-x divide-line rounded-xl border border-line bg-card">
              <div className="min-w-0 p-4">
                <p className="text-[10px] font-bold text-muted">
                  {displayedWeeklyDifference > 0
                    ? "Déficit acumulado"
                    : displayedWeeklyDifference < 0
                      ? "Superávit acumulado"
                      : "Saldo equilibrado"}
                </p>
                {mealsLoading ? (
                  <span className="mt-2 block h-7 w-24 animate-pulse rounded bg-line" />
                ) : (
                  <strong className="mt-1 block truncate text-2xl font-black tracking-tight text-brand-dark">
                    <span
                      className={
                        !weeklySummaryAvailable && selectedWeek == "previous"
                          ? ""
                          : "blur-sm"
                      }
                    >
                      {Math.abs(displayedWeeklyDifference).toLocaleString(
                        "pt-BR",
                      )}
                    </span>{" "}
                    <span className="text-xs font-bold text-muted">kcal</span>
                  </strong>
                )}
              </div>

              <div className="min-w-0 p-4">
                <p className="text-[10px] font-bold text-muted">
                  Equivalência estimada
                </p>
                {mealsLoading ? (
                  <span className="mt-2 block h-7 w-20 animate-pulse rounded bg-line" />
                ) : (
                  <strong className="mt-1 block truncate text-2xl font-black tracking-tight text-brand-dark">
                    <span
                      className={
                        !weeklySummaryAvailable && selectedWeek == "previous"
                          ? ""
                          : "blur-sm"
                      }
                    >
                      {Math.abs(
                        displayedWeeklyDifference / 7700,
                      ).toLocaleString("pt-BR", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </span>{" "}
                    <span className="text-xs font-bold text-muted">kg</span>
                  </strong>
                )}
              </div>
            </div>
            <p className="mt-2 text-right text-[11px] text-muted">
              {displayedWeeklyDaysCount}{" "}
              {displayedWeeklyDaysCount === 1
                ? "dia contabilizado"
                : "dias contabilizados"}
            </p>
            {!weeklySummaryAvailable && (
              <p className="mt-3 flex items-center gap-2 rounded-xl border border-brand/15 bg-brand-soft/60 px-3 py-2.5 text-xs font-semibold text-brand-dark">
                <BsLockFill
                  className="shrink-0 text-brand"
                  aria-hidden="true"
                />
                {selectedWeek == "previous"
                  ? "Resumo da semana anterior "
                  : " O resumo semanal libera no domingo, último dia da semana."}
              </p>
            )}
            <p className="mt-3 text-[10px] text-muted">
              Estimativa aproximada · 7.700 kcal ≈ 1 kg.
            </p>
          </div>

          {weeklySummaryLocked && (
            <div className="absolute inset-0 z-10 grid place-items-center bg-card/65 p-4 text-center backdrop-blur-[2px]">
              <div className="max-w-[280px]">
                <p className="text-sm font-black text-ink">
                  Entre para ver seu resumo semanal
                </p>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  Crie uma conta ou entre para acompanhar seu saldo de calorias.
                </p>
                <Link
                  href="/auth"
                  className="mt-3 inline-flex min-h-10 items-center justify-center rounded-xl bg-brand-dark px-4 py-2 text-xs font-extrabold text-white transition-colors hover:bg-brand"
                >
                  Entrar ou criar conta
                </Link>
              </div>
            </div>
          )}
        </section>
      </section>

      <AnimatePresence>
        {selectedMeal && (
          <motion.div
            className="fixed inset-0 z-40 flex items-end justify-center bg-overlay/40 p-0 backdrop-blur-sm md:items-center md:p-4"
            role="presentation"
            onMouseDown={() => setSelectedMeal(null)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="w-full max-w-[460px] rounded-t-[22px] bg-card p-5 shadow-2xl md:rounded-[18px]"
              role="dialog"
              aria-modal="true"
              aria-labelledby="meal-details-title"
              onMouseDown={(event) => event.stopPropagation()}
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="mb-1 text-xs font-black  text-brand">
                    Detalhes da refeição
                  </p>
                  <h2
                    id="meal-details-title"
                    className="m-0 text-xl font-black"
                  >
                    {selectedMeal.name}
                  </h2>
                  <p className="mt-1 text-xs text-muted">
                    {selectedMeal.category} · {selectedMeal.time}
                  </p>
                </div>
                <button
                  type="button"
                  className="grid size-[34px] place-items-center rounded-full border border-border bg-card text-xl text-muted"
                  onClick={() => setSelectedMeal(null)}
                  aria-label="Fechar detalhes"
                >
                  ×
                </button>
              </div>
              <div className="mt-5 grid gap-2">
                {selectedMeal.foods.length > 0 ? (
                  selectedMeal.foods.map((food, index) => (
                    <div
                      key={`${food.name}-${index}`}
                      className="flex items-center justify-between rounded-xl bg-surface px-3 py-3 text-xs"
                    >
                      <span>{food.name}</span>
                      <strong>{food.calories} kcal</strong>
                    </div>
                  ))
                ) : (
                  <p className="rounded-xl bg-surface p-3 text-xs text-muted">
                    Os alimentos individuais não foram informados para esta
                    refeição.
                  </p>
                )}
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-border pt-3 text-sm">
                <strong>Total</strong>
                <strong>{selectedMeal.calories} kcal</strong>
              </div>
              <button
                type="button"
                className="mt-5 min-h-11 w-full rounded-xl border border-red-200 bg-red-50 text-sm font-bold text-red-600 md:hidden"
                onClick={() => {
                  onRemoveMeal(selectedMeal.id);
                  setSelectedMeal(null);
                }}
              >
                Excluir
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        className="fixed bottom-[18px] right-[18px] z-20 grid size-14 place-items-center rounded-full bg-primary text-[28px] leading-none text-primary-foreground shadow-xl md:hidden"
        type="button"
        onClick={onOpenMeal}
        aria-label="Adicionar alimento"
      >
        ＋
      </button>
      <div className="fixed bottom-[86px] right-[18px] z-20 md:bottom-[18px]">
        {waterInfoOpen && (
          <div
            id="water-goal-info"
            role="tooltip"
            className="absolute bottom-full right-0 mb-2 w-56 rounded-xl border border-sky-200 bg-card p-3 text-xs leading-relaxed text-ink shadow-xl"
          >
            <strong className="block">Meta diária estimada de água</strong>
            <span className="mt-1 block text-muted">
              Peso corporal × 35 ml. Sua meta:{" "}
              {waterGoalMl.toLocaleString("pt-BR")} ml (
              {(waterGoalMl / 1000).toLocaleString("pt-BR", {
                minimumFractionDigits: 1,
                maximumFractionDigits: 2,
              })}
              L) por dia.
            </span>
          </div>
        )}
        <button
          type="button"
          className="grid size-14 place-content-center rounded-full border border-sky-200 bg-sky-50 text-center text-sky-800 shadow-lg"
          aria-label="Explicação da meta diária de água"
          aria-expanded={waterInfoOpen}
          aria-controls="water-goal-info"
          onClick={() => setWaterInfoOpen((open) => !open)}
        >
          <BsDropletFill
            className="mx-auto text-[13px] text-sky-500"
            aria-hidden="true"
          />
          <span className="text-[8px] font-bold leading-tight">Água</span>
          <strong className="text-[9px] leading-tight">
            {(waterGoalMl / 1000).toLocaleString("pt-BR", {
              minimumFractionDigits: 1,
              maximumFractionDigits: 2,
            })}
            L
          </strong>
        </button>
      </div>
    </motion.main>
  );
}
