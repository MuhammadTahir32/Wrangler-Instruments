/**
 * International Quotes & RFQ Pipeline Console (Kanban / 40px Table Toggle)
 * Wrangler Surgical Instruments · P6-07
 * Matches HIFI-ADMIN-SPEC.md §7.1
 * Strict TypeScript: Zero `any` policy
 */

import React, { useState, useMemo } from "react";
import { Link } from "@tanstack/react-router";
import {
  Search,
  Download,
  RotateCcw,
  Printer,
  ChevronRight,
  Globe2,
  Clock,
  Layers,
  Kanban,
  Table as TableIcon,
  CheckCircle2,
  AlertCircle,
  X,
  ArrowRight,
  GripVertical,
} from "lucide-react";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragEndEvent,
  useDroppable,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  AdminQuoteDossier,
  QuotePipelineStage,
  STAGE_CONFIG,
  formatQuotePrice,
  computeSlaRemaining,
  useAdminQuotesStore,
} from "./admin-quotes-store";
import { ProformaInvoiceModal } from "./ProformaInvoiceModal";
import { downloadCsv, CsvColumn } from "../table/csv-export";
import { useOptionalAdminToast } from "../feedback/AdminToastContext";

export function AdminQuotesListPage(): React.JSX.Element {
  const { quotes, transitionQuoteStage, moveQuote, resetQuotes } =
    useAdminQuotesStore();
  const toast = useOptionalAdminToast();

  // View mode toggle
  const [viewMode, setViewMode] = useState<"kanban" | "table">("kanban");

  // DND Kit active dragged card state
  const [activeQuote, setActiveQuote] = useState<AdminQuoteDossier | null>(null);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState("");
  const [stageFilter, setStageFilter] = useState<string>("all");
  const [currencyFilter, setCurrencyFilter] = useState<string>("all");
  const [assigneeFilter, setAssigneeFilter] = useState<string>("all");

  // Modal state
  const [proformaQuote, setProformaQuote] = useState<AdminQuoteDossier | null>(
    null
  );

  // Filtered quotes
  const filteredQuotes = useMemo(() => {
    return quotes.filter((q) => {
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchesRfq = q.quoteNumber.toLowerCase().includes(query);
        const matchesBuyer = q.buyer.organizationName.toLowerCase().includes(query);
        const matchesContact = q.buyer.contactName.toLowerCase().includes(query);
        const matchesCountry = q.buyer.country.toLowerCase().includes(query);
        const matchesItem = q.items.some(
          (it) =>
            it.sku.toLowerCase().includes(query) ||
            it.name.toLowerCase().includes(query)
        );
        if (
          !matchesRfq &&
          !matchesBuyer &&
          !matchesContact &&
          !matchesCountry &&
          !matchesItem
        ) {
          return false;
        }
      }

      if (stageFilter !== "all" && q.stage !== stageFilter) {
        return false;
      }

      if (
        currencyFilter !== "all" &&
        q.commercialTerms.currency !== currencyFilter
      ) {
        return false;
      }

      if (
        assigneeFilter !== "all" &&
        q.assignedStaffId !== assigneeFilter
      ) {
        return false;
      }

      return true;
    });
  }, [quotes, searchQuery, stageFilter, currencyFilter, assigneeFilter]);

  // Aggregate Metrics
  const metrics = useMemo(() => {
    const totalPipeline = quotes.length;
    const activePipelineValue = quotes
      .filter((q) => q.stage !== "declined")
      .reduce((sum, q) => sum + q.totalQuotedValue, 0);

    const underSlaReview = quotes.filter((q) => {
      if (q.stage !== "new_submission") return false;
      const sla = computeSlaRemaining(q.submittedAt, q.slaTargetHours);
      return !sla.isOverdue;
    }).length;

    const inProductionCount = quotes.filter(
      (q) => q.stage === "in_production"
    ).length;

    return { totalPipeline, activePipelineValue, underSlaReview, inProductionCount };
  }, [quotes]);

  // Kanban Columns Definition
  const kanbanStages: QuotePipelineStage[] = [
    "new_submission",
    "metallurgy_review",
    "proforma_issued",
    "in_production",
    "completed_exported",
  ];

  const handleAdvanceStage = (
    quoteId: string,
    currentStage: QuotePipelineStage
  ) => {
    const stageFlow: Record<QuotePipelineStage, QuotePipelineStage | null> = {
      new_submission: "metallurgy_review",
      metallurgy_review: "proforma_issued",
      proforma_issued: "in_production",
      in_production: "completed_exported",
      completed_exported: null,
      declined: null,
    };
    const next = stageFlow[currentStage];
    if (next) {
      transitionQuoteStage(quoteId, next);
      toast?.showSuccessToast(`Advanced to ${STAGE_CONFIG[next].label}`);
    }
  };

  // DND Kit Sensors & Handlers
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const activeId = String(event.active.id);
    const found = quotes.find((q) => q.id === activeId);
    if (found) {
      setActiveQuote(found);
    }
  };

  const handleDragCancel = () => {
    setActiveQuote(null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveQuote(null);

    if (!over) return;

    const activeQuoteId = String(active.id);
    const quoteToMove = quotes.find((q) => q.id === activeQuoteId);
    if (!quoteToMove) return;

    let targetStage: QuotePipelineStage | null = null;
    let targetIndex: number | undefined = undefined;

    const overData = over.data.current;

    if (
      overData?.type === "column" ||
      kanbanStages.includes(over.id as QuotePipelineStage)
    ) {
      targetStage = (overData?.stage || over.id) as QuotePipelineStage;
    } else if (overData?.type === "card") {
      targetStage = overData.stage as QuotePipelineStage;
      const overQuoteId = String(over.id);
      const overQuoteIndex = quotes.findIndex((q) => q.id === overQuoteId);
      if (overQuoteIndex >= 0) {
        targetIndex = overQuoteIndex;
      }
    } else {
      const overQuote = quotes.find((q) => q.id === String(over.id));
      if (overQuote) {
        targetStage = overQuote.stage;
      }
    }

    if (!targetStage) return;

    if (quoteToMove.stage !== targetStage || targetIndex !== undefined) {
      moveQuote(quoteToMove.id, targetStage, targetIndex);
      if (quoteToMove.stage !== targetStage) {
        toast?.showSuccessToast(
          `Moved ${quoteToMove.quoteNumber} to ${STAGE_CONFIG[targetStage]?.label || targetStage}`
        );
      }
    }
  };

  const handleExportCsv = () => {
    const columns: CsvColumn<AdminQuoteDossier>[] = [
      { header: "RFQ Number", accessor: "quoteNumber" },
      {
        header: "Date Submitted",
        accessor: (row) => new Date(row.submittedAt).toLocaleDateString("en-GB"),
      },
      {
        header: "Stage",
        accessor: (row) => STAGE_CONFIG[row.stage]?.label || row.stage,
      },
      {
        header: "Buyer Organization",
        accessor: (row) => row.buyer.organizationName,
      },
      {
        header: "Contact Person",
        accessor: (row) => row.buyer.contactName,
      },
      {
        header: "Country",
        accessor: (row) => row.buyer.country,
      },
      {
        header: "Currency",
        accessor: (row) => row.commercialTerms.currency,
      },
      {
        header: "Total Units",
        accessor: (row) =>
          row.items.reduce((sum, it) => sum + it.quantity, 0),
      },
      {
        header: "Quoted Value",
        accessor: (row) => row.totalQuotedValue,
      },
      {
        header: "Assigned Specialist",
        accessor: (row) => row.assignedStaffName || "Unassigned",
      },
    ];

    downloadCsv(
      filteredQuotes,
      columns,
      `wrangler-rfqs-${new Date().toISOString().slice(0, 10)}.csv`
    );
    toast?.showSuccessToast(`Exported ${filteredQuotes.length} RFQs to CSV`);
  };

  const handleReset = () => {
    resetQuotes();
    toast?.showSuccessToast("Reset demo RFQ pipeline to initial records.");
  };

  const clearFilters = () => {
    setSearchQuery("");
    setStageFilter("all");
    setCurrencyFilter("all");
    setAssigneeFilter("all");
  };

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    stageFilter !== "all" ||
    currencyFilter !== "all" ||
    assigneeFilter !== "all";

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner & Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-steel-200">
        <div>
          <h1 className="text-xl md:text-2xl font-bold tracking-tight text-ink-950 font-serif">
            International Quotes & RFQ Pipeline
          </h1>
          <p className="text-xs text-steel-600 mt-1">
            Global hospital tenders, 24-hour SLA countdown, metallurgy tooling estimates, and export proforma generation.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* View Toggle */}
          <div className="flex items-center p-0.5 bg-steel-100 rounded-lg border border-steel-300">
            <button
              type="button"
              onClick={() => setViewMode("kanban")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded ${
                viewMode === "kanban"
                  ? "bg-white text-petrol-900 shadow-sm"
                  : "text-steel-600 hover:text-ink-950"
              }`}
            >
              <Kanban className="w-3.5 h-3.5" />
              <span>Kanban</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("table")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded ${
                viewMode === "table"
                  ? "bg-white text-petrol-900 shadow-sm"
                  : "text-steel-600 hover:text-ink-950"
              }`}
            >
              <TableIcon className="w-3.5 h-3.5" />
              <span>Table</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded border border-steel-300 bg-white text-steel-700 hover:bg-steel-50 transition-colors shadow-sm"
          >
            <RotateCcw className="w-3.5 h-3.5 text-steel-500" />
            <span>Reset Demo</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded bg-petrol-700 hover:bg-petrol-600 text-white transition-colors shadow-sm"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* 4 Pipeline Metric KPI Badges */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-white border border-steel-200 rounded-lg shadow-sm">
          <div className="flex items-center justify-between text-steel-500 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              Total RFQ Pipeline
            </span>
            <Layers className="w-4 h-4 text-petrol-700" />
          </div>
          <p className="font-mono text-2xl font-bold text-ink-950">
            {metrics.totalPipeline} Dossiers
          </p>
          <p className="text-[10px] text-steel-500 mt-0.5">
            Active international hospital inquiries
          </p>
        </div>

        <div className="p-4 bg-white border border-steel-200 rounded-lg shadow-sm">
          <div className="flex items-center justify-between text-steel-500 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              Active Pipeline Value
            </span>
            <Globe2 className="w-4 h-4 text-petrol-700" />
          </div>
          <p className="font-mono text-2xl font-bold text-petrol-800">
            {formatQuotePrice(metrics.activePipelineValue, "USD")}
          </p>
          <p className="text-[10px] text-steel-500 mt-0.5">
            Estimated wholesale FOB export value
          </p>
        </div>

        <div className="p-4 bg-white border border-steel-200 rounded-lg shadow-sm">
          <div className="flex items-center justify-between text-steel-500 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              Under 24h SLA Review
            </span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <p className="font-mono text-2xl font-bold text-amber-700">
            {metrics.underSlaReview}
          </p>
          <p className="text-[10px] text-steel-500 mt-0.5">
            Within 24h factory quotation window
          </p>
        </div>

        <div className="p-4 bg-white border border-steel-200 rounded-lg shadow-sm">
          <div className="flex items-center justify-between text-steel-500 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              In Production
            </span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="font-mono text-2xl font-bold text-emerald-700">
            {metrics.inProductionCount} Orders
          </p>
          <p className="text-[10px] text-steel-500 mt-0.5">
            Confirmed & forging in Sialkot plant
          </p>
        </div>
      </div>

      {/* Toolbar: Search & Facets */}
      <div className="p-3.5 bg-white border border-steel-200 rounded-lg shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-steel-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by RFQ #, Buyer Hospital, Country, Contact, or SKU..."
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-steel-300 rounded focus:ring-2 focus:ring-petrol-700 focus:outline-none"
            />
          </div>

          {/* Facets */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Stage Filter */}
            <select
              aria-label="Filter by Stage"
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value)}
              className="text-xs bg-white border border-steel-300 rounded px-2.5 py-1.5 text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
            >
              <option value="all">All Stages</option>
              <option value="new_submission">1. New Submissions</option>
              <option value="metallurgy_review">2. Metallurgy Review</option>
              <option value="proforma_issued">3. Proforma Issued</option>
              <option value="in_production">4. In Production</option>
              <option value="completed_exported">5. Completed & Exported</option>
              <option value="declined">Declined</option>
            </select>

            {/* Currency Filter */}
            <select
              aria-label="Filter by Currency"
              value={currencyFilter}
              onChange={(e) => setCurrencyFilter(e.target.value)}
              className="text-xs bg-white border border-steel-300 rounded px-2.5 py-1.5 text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
            >
              <option value="all">All Currencies</option>
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
            </select>

            {/* Assignee Filter */}
            <select
              aria-label="Filter by Assignee"
              value={assigneeFilter}
              onChange={(e) => setAssigneeFilter(e.target.value)}
              className="text-xs bg-white border border-steel-300 rounded px-2.5 py-1.5 text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
            >
              <option value="all">All Specialists</option>
              <option value="staff-1">Hamza Farooq</option>
              <option value="staff-2">Tariq Bashir</option>
              <option value="staff-3">Zubair Siddiqui</option>
            </select>

            {/* Clear Filters */}
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 text-xs text-rose-700 hover:text-rose-900 px-2 py-1.5 rounded hover:bg-rose-50"
              >
                <X className="w-3.5 h-3.5" />
                <span>Clear Filters</span>
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between text-[11px] text-steel-500 pt-1 border-t border-steel-100">
          <span>
            Showing <strong>{filteredQuotes.length}</strong> of{" "}
            <strong>{quotes.length}</strong> quotation dossiers
          </span>
        </div>
      </div>

      {/* Main Workspace: Kanban Board vs Table */}
      {viewMode === "kanban" ? (
        /* Kanban Pipeline View with @dnd-kit Drag and Drop */
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragCancel={handleDragCancel}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-start">
            {kanbanStages.map((stageKey) => {
              const stageConf = STAGE_CONFIG[stageKey];
              const columnQuotes = filteredQuotes.filter(
                (q) => q.stage === stageKey
              );

              return (
                <KanbanColumn
                  key={stageKey}
                  stageKey={stageKey}
                  stageConf={stageConf}
                  columnQuotes={columnQuotes}
                  onPreviewProforma={setProformaQuote}
                  onAdvanceStage={handleAdvanceStage}
                  isDraggingActive={Boolean(activeQuote)}
                />
              );
            })}
          </div>

          <DragOverlay
            dropAnimation={{
              duration: 200,
              easing: "cubic-bezier(0.18, 0.67, 0.6, 1.22)",
            }}
          >
            {activeQuote ? <KanbanCardOverlay quote={activeQuote} /> : null}
          </DragOverlay>
        </DndContext>
      ) : (
        /* 40px Compact Density Table View */
        <div className="bg-white border border-steel-200 rounded-lg shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-steel-50 border-b border-steel-200 text-steel-700 font-bold uppercase text-[10px] tracking-wider h-10">
                <tr>
                  <th className="py-2.5 px-3">RFQ #</th>
                  <th className="py-2.5 px-3">Submitted</th>
                  <th className="py-2.5 px-3">Buyer Hospital & Country</th>
                  <th className="py-2.5 px-2 text-center">Units</th>
                  <th className="py-2.5 px-3 text-right">Quoted Value</th>
                  <th className="py-2.5 px-3 text-center">Pipeline Stage</th>
                  <th className="py-2.5 px-3 text-center">24h SLA</th>
                  <th className="py-2.5 px-3">Assigned Lead</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-steel-100">
                {filteredQuotes.length === 0 ? (
                  <tr>
                    <td
                      colSpan={9}
                      className="py-12 text-center text-steel-500"
                    >
                      <div className="max-w-xs mx-auto space-y-2">
                        <AlertCircle className="w-8 h-8 text-steel-400 mx-auto" />
                        <p className="font-semibold text-ink-950">
                          No quotation dossiers matched your filters
                        </p>
                        {hasActiveFilters && (
                          <button
                            type="button"
                            onClick={clearFilters}
                            className="mt-2 px-3 py-1 bg-petrol-700 hover:bg-petrol-600 text-white rounded text-xs font-semibold"
                          >
                            Clear Filters
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredQuotes.map((q) => {
                    const stageConf = STAGE_CONFIG[q.stage];
                    const sla = computeSlaRemaining(
                      q.submittedAt,
                      q.slaTargetHours
                    );
                    const totalUnits = q.items.reduce(
                      (sum, it) => sum + it.quantity,
                      0
                    );

                    return (
                      <tr
                        key={q.id}
                        className="h-10 hover:bg-steel-50/60 transition-colors"
                      >
                        <td className="py-2 px-3 font-mono font-bold text-petrol-800 whitespace-nowrap">
                          <Link
                            to="/admin/quotes"
                            search={{ id: q.id }}
                            className="hover:underline hover:text-petrol-900"
                          >
                            {q.quoteNumber}
                          </Link>
                        </td>

                        <td className="py-2 px-3 text-steel-600 whitespace-nowrap text-[11px] font-mono">
                          {new Date(q.submittedAt).toLocaleDateString("en-GB", {
                            day: "2-digit",
                            month: "short",
                          })}
                        </td>

                        <td className="py-2 px-3">
                          <div className="font-semibold text-ink-950 truncate max-w-[200px]">
                            {q.buyer.organizationName}
                          </div>
                          <div className="text-[10px] text-steel-500 truncate max-w-[200px]">
                            {q.buyer.contactName} ·{" "}
                            <span className="font-medium text-petrol-800">
                              {q.buyer.country}
                            </span>
                          </div>
                        </td>

                        <td className="py-2 px-2 text-center font-mono font-semibold text-ink-950 text-xs">
                          {totalUnits}
                        </td>

                        <td className="py-2 px-3 text-right font-mono font-bold text-ink-950 whitespace-nowrap">
                          {formatQuotePrice(
                            q.totalQuotedValue,
                            q.commercialTerms.currency
                          )}
                        </td>

                        <td className="py-2 px-3 text-center whitespace-nowrap">
                          <span
                            className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full border ${stageConf.badgeClass}`}
                          >
                            {stageConf.label}
                          </span>
                        </td>

                        <td className="py-2 px-3 text-center whitespace-nowrap">
                          <span
                            className={`inline-block text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${sla.badgeClass}`}
                          >
                            {sla.statusText}
                          </span>
                        </td>

                        <td className="py-2 px-3 text-steel-700 whitespace-nowrap text-[11px]">
                          {q.assignedStaffName || "Unassigned"}
                        </td>

                        <td className="py-2 px-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => setProformaQuote(q)}
                              title="Print Proforma"
                              className="p-1 text-steel-500 hover:text-petrol-800 rounded hover:bg-steel-100"
                            >
                              <Printer className="w-3.5 h-3.5" />
                            </button>
                            <Link
                              to="/admin/quotes"
                              search={{ id: q.id }}
                              className="p-1 text-steel-500 hover:text-petrol-800 rounded hover:bg-steel-100"
                              title="Open Dossier"
                            >
                              <ChevronRight className="w-3.5 h-3.5" />
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Official Proforma Invoice Modal */}
      <ProformaInvoiceModal
        quote={proformaQuote}
        isOpen={Boolean(proformaQuote)}
        onClose={() => setProformaQuote(null)}
      />
    </div>
  );
}

interface SortableKanbanCardProps {
  quote: AdminQuoteDossier;
  stageKey: QuotePipelineStage;
  onPreviewProforma: (quote: AdminQuoteDossier) => void;
  onAdvanceStage: (quoteId: string, currentStage: QuotePipelineStage) => void;
}

function SortableKanbanCard({
  quote,
  stageKey,
  onPreviewProforma,
  onAdvanceStage,
}: SortableKanbanCardProps): React.JSX.Element {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: quote.id,
    data: {
      type: "card",
      quote,
      stage: stageKey,
    },
  });

  const style: React.CSSProperties = {
    transform: CSS.Translate.toString(transform),
    transition,
  };

  const sla = computeSlaRemaining(quote.submittedAt, quote.slaTargetHours);
  const totalUnits = quote.items.reduce((sum, it) => sum + it.quantity, 0);

  if (isDragging) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className="p-3 bg-petrol-50/50 border-2 border-dashed border-petrol-400 rounded-lg min-h-[140px] opacity-40"
        aria-hidden="true"
      />
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      data-testid={`kanban-card-${quote.id}`}
      className="p-3 bg-white border border-steel-200 rounded-lg shadow-xs hover:shadow-md hover:border-petrol-400 transition-all duration-200 space-y-2.5 group relative cursor-grab active:cursor-grabbing touch-none select-none"
    >
      <div className="flex items-start justify-between gap-1">
        <div className="flex items-center gap-1.5 min-w-0">
          <span
            className="text-steel-400 group-hover:text-petrol-700 p-0.5 rounded transition-colors shrink-0"
            aria-hidden="true"
          >
            <GripVertical className="w-3.5 h-3.5" />
          </span>
          <Link
            to="/admin/quotes"
            search={{ id: quote.id }}
            onPointerDown={(e) => e.stopPropagation()}
            className="font-mono text-xs font-bold text-petrol-800 hover:underline truncate cursor-pointer"
          >
            {quote.quoteNumber}
          </Link>
        </div>
        <span
          className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border shrink-0 ${sla.badgeClass}`}
        >
          {sla.statusText}
        </span>
      </div>

      <div>
        <p className="font-semibold text-xs text-ink-950 truncate">
          {quote.buyer.organizationName}
        </p>
        <div className="text-[10px] text-steel-500 flex items-center gap-1 mt-0.5">
          <Globe2 className="w-3 h-3 text-steel-400 shrink-0" />
          <span className="truncate">
            {quote.buyer.country} ({quote.buyer.countryCode})
          </span>
        </div>
      </div>

      <div className="pt-2 border-t border-steel-100 flex items-center justify-between text-xs">
        <span className="font-mono text-[11px] text-steel-600">
          {totalUnits} Units
        </span>
        <span className="font-mono font-bold text-ink-950">
          {formatQuotePrice(
            quote.totalQuotedValue,
            quote.commercialTerms.currency
          )}
        </span>
      </div>

      {/* Quick Actions Footer */}
      <div className="pt-2 border-t border-steel-100 flex items-center justify-between text-[11px]">
        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => onPreviewProforma(quote)}
          title="Preview Proforma"
          className="text-steel-500 hover:text-petrol-800 p-1 rounded hover:bg-steel-100 transition-colors cursor-pointer"
        >
          <Printer className="w-3.5 h-3.5" />
        </button>

        <div className="flex items-center gap-1">
          <Link
            to="/admin/quotes"
            search={{ id: quote.id }}
            onPointerDown={(e) => e.stopPropagation()}
            className="px-2 py-0.5 bg-steel-100 hover:bg-steel-200 text-ink-950 rounded font-medium text-xs transition-colors cursor-pointer"
          >
            Edit
          </Link>
          {stageKey !== "completed_exported" && (
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => onAdvanceStage(quote.id, stageKey)}
              title="Advance Stage"
              className="p-1 text-petrol-700 hover:text-petrol-900 rounded hover:bg-petrol-50 transition-colors cursor-pointer"
            >
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

interface KanbanColumnProps {
  stageKey: QuotePipelineStage;
  stageConf: (typeof STAGE_CONFIG)[QuotePipelineStage];
  columnQuotes: AdminQuoteDossier[];
  onPreviewProforma: (quote: AdminQuoteDossier) => void;
  onAdvanceStage: (quoteId: string, currentStage: QuotePipelineStage) => void;
  isDraggingActive: boolean;
}

function KanbanColumn({
  stageKey,
  stageConf,
  columnQuotes,
  onPreviewProforma,
  onAdvanceStage,
  isDraggingActive,
}: KanbanColumnProps): React.JSX.Element {
  const { setNodeRef, isOver } = useDroppable({
    id: stageKey,
    data: {
      type: "column",
      stage: stageKey,
    },
  });

  const columnValue = useMemo(() => {
    return columnQuotes.reduce((acc, q) => acc + q.totalQuotedValue, 0);
  }, [columnQuotes]);

  return (
    <div
      ref={setNodeRef}
      data-testid={`kanban-column-${stageKey}`}
      className={`rounded-lg p-3 border transition-all duration-200 flex flex-col min-h-[480px] ${
        isOver
          ? "bg-petrol-50/90 border-petrol-500 ring-2 ring-petrol-400/40 shadow-md"
          : isDraggingActive
          ? "bg-steel-100/90 border-steel-300 border-dashed"
          : "bg-steel-100/70 border-steel-200"
      }`}
    >
      {/* Column Header */}
      <div className="flex items-center justify-between pb-2 border-b border-steel-300">
        <div className="min-w-0 pr-2">
          <h2 className="text-xs font-bold text-ink-950 truncate">
            {stageConf.columnTitle}
          </h2>
          <div className="text-[10px] font-mono text-steel-500 mt-0.5 truncate">
            {formatQuotePrice(columnValue, "USD")}
          </div>
        </div>
        <span
          className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border transition-colors shrink-0 ${
            isOver
              ? "bg-petrol-700 text-white border-petrol-800"
              : "bg-white text-petrol-800 border-steel-200"
          }`}
        >
          {columnQuotes.length}
        </span>
      </div>

      {/* Cards Sortable Container */}
      <SortableContext
        id={stageKey}
        items={columnQuotes.map((q) => q.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="space-y-3 mt-3 flex-1 flex flex-col">
          {columnQuotes.length === 0 ? (
            <div
              className={`p-5 text-center text-xs italic rounded border border-dashed flex-1 flex flex-col items-center justify-center transition-colors min-h-[140px] ${
                isOver
                  ? "bg-petrol-100/60 border-petrol-400 text-petrol-800 font-semibold"
                  : "bg-white/40 border-steel-300 text-steel-400"
              }`}
            >
              <span>{isOver ? "Drop dossier here" : "No dossiers in this stage"}</span>
              <span className="text-[10px] text-steel-400 not-italic mt-1 font-mono">
                Drag cards to transition
              </span>
            </div>
          ) : (
            columnQuotes.map((q) => (
              <SortableKanbanCard
                key={q.id}
                quote={q}
                stageKey={stageKey}
                onPreviewProforma={onPreviewProforma}
                onAdvanceStage={onAdvanceStage}
              />
            ))
          )}
        </div>
      </SortableContext>
    </div>
  );
}

function KanbanCardOverlay({
  quote,
}: {
  quote: AdminQuoteDossier;
}): React.JSX.Element {
  const sla = computeSlaRemaining(quote.submittedAt, quote.slaTargetHours);
  const totalUnits = quote.items.reduce((sum, it) => sum + it.quantity, 0);

  return (
    <div className="p-3 bg-white border-2 border-petrol-500 rounded-lg shadow-2xl rotate-2 scale-105 space-y-2.5 cursor-grabbing pointer-events-none w-64 ring-4 ring-petrol-500/20">
      <div className="flex items-start justify-between gap-1.5">
        <div className="flex items-center gap-1.5">
          <GripVertical className="w-3.5 h-3.5 text-petrol-700" />
          <span className="font-mono text-xs font-bold text-petrol-800">
            {quote.quoteNumber}
          </span>
        </div>
        <span
          className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border ${sla.badgeClass}`}
        >
          {sla.statusText}
        </span>
      </div>

      <div>
        <p className="font-semibold text-xs text-ink-950 truncate">
          {quote.buyer.organizationName}
        </p>
        <div className="text-[10px] text-steel-500 flex items-center gap-1 mt-0.5">
          <Globe2 className="w-3 h-3 text-steel-400 shrink-0" />
          <span className="truncate">
            {quote.buyer.country} ({quote.buyer.countryCode})
          </span>
        </div>
      </div>

      <div className="pt-2 border-t border-steel-100 flex items-center justify-between text-xs">
        <span className="font-mono text-[11px] text-steel-600">
          {totalUnits} Units
        </span>
        <span className="font-mono font-bold text-ink-950">
          {formatQuotePrice(
            quote.totalQuotedValue,
            quote.commercialTerms.currency
          )}
        </span>
      </div>
    </div>
  );
}
