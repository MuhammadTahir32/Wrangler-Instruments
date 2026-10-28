/**
 * 40px Compact Density Domestic COD Orders Table & Management Console
 * Wrangler Surgical Instruments · P6-06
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
  Truck,
  ExternalLink,
  Package,
  CheckCircle,
  AlertCircle,
  Clock,
  X,
} from "lucide-react";
import {
  AdminOrder,
  AdminOrderStatus,
  ORDER_STATUS_CONFIG,
  COURIER_PARTNER_CONFIG,
  COD_STATUS_CONFIG,
  formatPkr,
  useAdminOrdersStore,
} from "./admin-orders-store";
import { OrderPackingSlipModal } from "./OrderPackingSlipModal";
import { downloadCsv, CsvColumn } from "../table/csv-export";
import { useOptionalAdminToast } from "../feedback/AdminToastContext";

export function AdminOrdersListPage(): React.JSX.Element {
  const { orders, bulkUpdateStatus, resetOrders } = useAdminOrdersStore();
  const toast = useOptionalAdminToast();

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [courierFilter, setCourierFilter] = useState<string>("all");
  const [cashFilter, setCashFilter] = useState<string>("all");

  // Selection
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Slip modal state
  const [slipOrder, setSlipOrder] = useState<AdminOrder | null>(null);

  // Filtered orders
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesOrder = order.orderNumber.toLowerCase().includes(q);
        const matchesDoctor = order.customer.fullName.toLowerCase().includes(q);
        const matchesClinic = order.customer.clinicOrHospital.toLowerCase().includes(q);
        const matchesCity = order.customer.city.toLowerCase().includes(q);
        const matchesTracking = order.courier.trackingNumber.toLowerCase().includes(q);
        const matchesSku = order.items.some((it) =>
          it.sku.toLowerCase().includes(q) || it.name.toLowerCase().includes(q)
        );
        if (
          !matchesOrder &&
          !matchesDoctor &&
          !matchesClinic &&
          !matchesCity &&
          !matchesTracking &&
          !matchesSku
        ) {
          return false;
        }
      }

      // Status filter
      if (statusFilter !== "all" && order.status !== statusFilter) {
        return false;
      }

      // Courier filter
      if (courierFilter !== "all" && order.courier.partner !== courierFilter) {
        return false;
      }

      // Cash filter
      if (cashFilter !== "all" && order.codReconciliation.status !== cashFilter) {
        return false;
      }

      return true;
    });
  }, [orders, searchQuery, statusFilter, courierFilter, cashFilter]);

  // Aggregate Metrics
  const metrics = useMemo(() => {
    const totalOrders = orders.length;
    const inTransit = orders
      .filter((o) =>
        ["pending_verification", "confirmed", "processing", "dispatched", "out_for_delivery"].includes(
          o.status
        )
      )
      .reduce((sum, o) => sum + o.totalPkr, 0);

    const pendingRemittance = orders
      .filter((o) => o.codReconciliation.status === "collected")
      .reduce((sum, o) => sum + o.totalPkr, 0);

    const settledMetro = orders
      .filter((o) => o.codReconciliation.status === "remitted")
      .reduce((sum, o) => sum + o.totalPkr, 0);

    return { totalOrders, inTransit, pendingRemittance, settledMetro };
  }, [orders]);

  // Selection handlers
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(filteredOrders.map((o) => o.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectRow = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Bulk status updates
  const handleBulkStatus = (status: AdminOrderStatus) => {
    bulkUpdateStatus(selectedIds, status);
    toast?.showSuccessToast(
      `Updated ${selectedIds.length} orders to ${ORDER_STATUS_CONFIG[status].label}`
    );
    setSelectedIds([]);
  };

  // CSV export
  const handleExportCsv = (ordersToExport = filteredOrders) => {
    const columns: CsvColumn<AdminOrder>[] = [
      { header: "Order Number", accessor: "orderNumber" },
      {
        header: "Date Placed",
        accessor: (row) => new Date(row.createdAt).toLocaleDateString("en-PK"),
      },
      {
        header: "Status",
        accessor: (row) =>
          ORDER_STATUS_CONFIG[row.status]?.label || row.status,
      },
      {
        header: "Doctor / Contact",
        accessor: (row) => row.customer.fullName,
      },
      {
        header: "Hospital / Clinic",
        accessor: (row) => row.customer.clinicOrHospital,
      },
      {
        header: "City",
        accessor: (row) => row.customer.city,
      },
      {
        header: "Phone",
        accessor: (row) => row.customer.phone,
      },
      {
        header: "Courier Partner",
        accessor: (row) =>
          COURIER_PARTNER_CONFIG[row.courier.partner]?.name,
      },
      {
        header: "Consignment CN",
        accessor: (row) => row.courier.trackingNumber,
      },
      {
        header: "Cash Status",
        accessor: (row) =>
          COD_STATUS_CONFIG[row.codReconciliation.status]?.label ||
          row.codReconciliation.status,
      },
      {
        header: "COD Total (PKR)",
        accessor: (row) => row.totalPkr,
      },
    ];

    downloadCsv(
      ordersToExport,
      columns,
      `wrangler-orders-${new Date().toISOString().slice(0, 10)}.csv`
    );
    toast?.showSuccessToast(`Exported ${ordersToExport.length} orders to CSV`);
  };

  const handleReset = () => {
    resetOrders();
    setSelectedIds([]);
    toast?.showSuccessToast("Reset demo orders to authentic defaults.");
  };

  const clearFilters = () => {
    setSearchQuery("");
    setStatusFilter("all");
    setCourierFilter("all");
    setCashFilter("all");
  };

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    statusFilter !== "all" ||
    courierFilter !== "all" ||
    cashFilter !== "all";

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner & Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-steel-200">
        <div>
          <h1 className="text-xl md:text-2xl font-bold tracking-tight text-ink-950 font-serif">
            Domestic COD Orders & Dispatch
          </h1>
          <p className="text-xs text-steel-600 mt-1">
            Cash-on-Delivery verification, courier consignment manifests (Leopard, TCS, Trax, M&P), and Habib Metro Bank remittance settlement.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded border border-steel-300 bg-white text-steel-700 hover:bg-steel-50 transition-colors shadow-sm"
          >
            <RotateCcw className="w-3.5 h-3.5 text-steel-500" />
            <span>Reset Demo Data</span>
          </button>

          <button
            type="button"
            onClick={() => handleExportCsv(filteredOrders)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded bg-petrol-700 hover:bg-petrol-600 text-white transition-colors shadow-sm"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* 4 Financial & Operational Metric Badges */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-white border border-steel-200 rounded-lg shadow-xs hover:border-petrol-400 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-default">
          <div className="flex items-center justify-between text-steel-500 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              Total Domestic Orders
            </span>
            <Package className="w-4 h-4 text-petrol-700" />
          </div>
          <p className="font-mono text-2xl font-bold text-ink-950">
            {metrics.totalOrders}
          </p>
          <p className="text-[10px] text-steel-500 mt-0.5">
            Active in dispatch ledger
          </p>
        </div>

        <div className="p-4 bg-white border border-steel-200 rounded-lg shadow-xs hover:border-petrol-400 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-default">
          <div className="flex items-center justify-between text-steel-500 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              COD In Transit
            </span>
            <Truck className="w-4 h-4 text-amber-600" />
          </div>
          <p className="font-mono text-2xl font-bold text-ink-950">
            {formatPkr(metrics.inTransit)}
          </p>
          <p className="text-[10px] text-steel-500 mt-0.5">
            With courier riders & out for delivery
          </p>
        </div>

        <div className="p-4 bg-white border border-steel-200 rounded-lg shadow-xs hover:border-petrol-400 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-default">
          <div className="flex items-center justify-between text-steel-500 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              Pending Remittance
            </span>
            <Clock className="w-4 h-4 text-sky-600" />
          </div>
          <p className="font-mono text-2xl font-bold text-ink-950">
            {formatPkr(metrics.pendingRemittance)}
          </p>
          <p className="text-[10px] text-steel-500 mt-0.5">
            Collected by rider; awaiting bank deposit
          </p>
        </div>

        <div className="p-4 bg-white border border-steel-200 rounded-lg shadow-xs hover:border-petrol-400 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-default">
          <div className="flex items-center justify-between text-steel-500 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              Settled in Habib Metro
            </span>
            <CheckCircle className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="font-mono text-2xl font-bold text-emerald-700">
            {formatPkr(metrics.settledMetro)}
          </p>
          <p className="text-[10px] text-steel-500 mt-0.5">
            Reconciled commercial bank deposits
          </p>
        </div>
      </div>

      {/* Toolbar: Search, Status, Courier & Cash Facets */}
      <div className="p-3.5 bg-white border border-steel-200 rounded-lg shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-steel-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Order #, Doctor, Clinic, City, Tracking CN, or SKU..."
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-steel-300 rounded focus:ring-2 focus:ring-petrol-700 focus:outline-none"
            />
          </div>

          {/* Facets */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Status Filter */}
            <select
              aria-label="Filter by Status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-xs bg-white border border-steel-300 rounded px-2.5 py-1.5 text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="pending_verification">Pending Verification</option>
              <option value="confirmed">Confirmed</option>
              <option value="processing">Processing</option>
              <option value="dispatched">Dispatched</option>
              <option value="out_for_delivery">Out for Delivery</option>
              <option value="delivered">Delivered</option>
              <option value="returned_rto">Returned / RTO</option>
              <option value="cancelled">Cancelled</option>
            </select>

            {/* Courier Filter */}
            <select
              aria-label="Filter by Courier"
              value={courierFilter}
              onChange={(e) => setCourierFilter(e.target.value)}
              className="text-xs bg-white border border-steel-300 rounded px-2.5 py-1.5 text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
            >
              <option value="all">All Couriers</option>
              <option value="leopard">Leopard Courier</option>
              <option value="tcs">TCS Express</option>
              <option value="trax">Trax Logistics</option>
              <option value="mnp">M&P Logistics</option>
            </select>

            {/* Cash Settlement Filter */}
            <select
              aria-label="Filter by COD Settlement"
              value={cashFilter}
              onChange={(e) => setCashFilter(e.target.value)}
              className="text-xs bg-white border border-steel-300 rounded px-2.5 py-1.5 text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
            >
              <option value="all">All Cash States</option>
              <option value="pending">Pending Collection</option>
              <option value="collected">Collected by Rider</option>
              <option value="remitted">Remitted to Bank</option>
              <option value="refunded">Refunded</option>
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

        {/* Results Count Tag */}
        <div className="flex items-center justify-between text-[11px] text-steel-500 pt-1 border-t border-steel-100">
          <span>
            Showing <strong>{filteredOrders.length}</strong> of{" "}
            <strong>{orders.length}</strong> orders
          </span>
          {selectedIds.length > 0 && (
            <span className="font-bold text-petrol-800">
              {selectedIds.length} orders selected
            </span>
          )}
        </div>
      </div>

      {/* 40px Compact Density Orders Table */}
      <div className="bg-white border border-steel-200 rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table
            data-testid="admin-data-table"
            aria-label="Administrative domestic COD orders dispatch table"
            className="w-full text-left text-xs border-collapse"
          >
            <thead className="bg-steel-50 border-b border-steel-200 text-steel-700 font-bold uppercase text-[10px] tracking-wider h-10">
              <tr>
                <th scope="col" className="py-2.5 px-3 w-10 text-center">
                  <input
                    type="checkbox"
                    aria-label="Select all orders"
                    checked={
                      filteredOrders.length > 0 &&
                      selectedIds.length === filteredOrders.length
                    }
                    onChange={handleSelectAll}
                    className="rounded border-steel-300 text-petrol-700 focus:ring-petrol-700"
                  />
                </th>
                <th scope="col" className="py-2.5 px-3">Order #</th>
                <th scope="col" className="py-2.5 px-3">Date</th>
                <th scope="col" className="py-2.5 px-3">Recipient Clinic & Doctor</th>
                <th scope="col" className="py-2.5 px-2 text-center">Units</th>
                <th scope="col" className="py-2.5 px-3 text-right">COD Total</th>
                <th scope="col" className="py-2.5 px-3 text-center">Status</th>
                <th scope="col" className="py-2.5 px-3">Courier CN</th>
                <th scope="col" className="py-2.5 px-3 text-center">COD Cash</th>
                <th scope="col" className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-steel-100">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-steel-500">
                    <div className="max-w-xs mx-auto space-y-2">
                      <AlertCircle className="w-8 h-8 text-steel-400 mx-auto" />
                      <p className="font-semibold text-ink-950">
                        No domestic orders matched your query
                      </p>
                      <p className="text-xs text-steel-500">
                        Try modifying search keywords or clearing active status/courier facets.
                      </p>
                      {hasActiveFilters && (
                        <button
                          type="button"
                          onClick={clearFilters}
                          className="mt-2 px-3 py-1 bg-petrol-700 hover:bg-petrol-600 text-white rounded text-xs font-semibold"
                        >
                          Clear Active Filters
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => {
                  const isSelected = selectedIds.includes(order.id);
                  const statusConfig = ORDER_STATUS_CONFIG[order.status];
                  const courierConfig = COURIER_PARTNER_CONFIG[order.courier.partner];
                  const codConfig = COD_STATUS_CONFIG[order.codReconciliation.status];

                  return (
                    <tr
                      key={order.id}
                      className={`h-10 hover:bg-steel-50/60 transition-colors ${
                        isSelected ? "bg-petrol-50/40" : ""
                      }`}
                    >
                      {/* Checkbox */}
                      <td className="py-2 px-3 text-center">
                        <input
                          type="checkbox"
                          aria-label={`Select order ${order.orderNumber}`}
                          checked={isSelected}
                          onChange={() => handleSelectRow(order.id)}
                          className="rounded border-steel-300 text-petrol-700 focus:ring-petrol-700"
                        />
                      </td>

                      {/* Order Number Link */}
                      <td className="py-2 px-3 font-mono font-bold text-petrol-800 whitespace-nowrap">
                        <Link
                          to="/admin/orders"
                          search={{ id: order.id }}
                          className="hover:underline hover:text-petrol-900 flex items-center gap-1"
                        >
                          <span>{order.orderNumber}</span>
                        </Link>
                      </td>

                      {/* Date */}
                      <td className="py-2 px-3 text-steel-600 whitespace-nowrap text-[11px] font-mono">
                        {new Date(order.createdAt).toLocaleDateString("en-PK", {
                          day: "2-digit",
                          month: "short",
                        })}
                      </td>

                      {/* Recipient & Clinic */}
                      <td className="py-2 px-3">
                        <div className="font-semibold text-ink-950 truncate max-w-[200px]">
                          {order.customer.fullName}
                        </div>
                        <div className="text-[10px] text-steel-500 truncate max-w-[200px]">
                          {order.customer.clinicOrHospital} ·{" "}
                          <span className="font-semibold text-petrol-800">
                            {order.customer.city}
                          </span>
                        </div>
                      </td>

                      {/* Units */}
                      <td className="py-2 px-2 text-center font-mono font-semibold text-ink-950 text-xs">
                        {order.items.reduce((sum, it) => sum + it.quantity, 0)}
                      </td>

                      {/* COD Total */}
                      <td className="py-2 px-3 text-right font-mono font-bold text-ink-950 whitespace-nowrap">
                        {formatPkr(order.totalPkr)}
                      </td>

                      {/* Order Status */}
                      <td className="py-2 px-3 text-center whitespace-nowrap">
                        <span
                          className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusConfig.badgeClass}`}
                        >
                          {statusConfig.label}
                        </span>
                      </td>

                      {/* Courier & Tracking */}
                      <td className="py-2 px-3 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${courierConfig.badgeClass}`}
                          >
                            {courierConfig.shortName}
                          </span>
                          <span className="font-mono text-[11px] text-steel-700">
                            {order.courier.trackingNumber}
                          </span>
                          {order.courier.trackingUrl && (
                            <a
                              href={order.courier.trackingUrl}
                              target="_blank"
                              rel="noreferrer"
                              title={`Track on ${courierConfig.shortName}`}
                              className="text-petrol-700 hover:text-petrol-900"
                            >
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      </td>

                      {/* COD Cash Status */}
                      <td className="py-2 px-3 text-center whitespace-nowrap">
                        <span
                          className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded border ${codConfig.badgeClass}`}
                        >
                          {codConfig.label}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-2 px-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setSlipOrder(order)}
                            title="Print Packing Slip"
                            className="p-1 text-steel-500 hover:text-petrol-800 rounded hover:bg-steel-100 transition-colors"
                          >
                            <Printer className="w-3.5 h-3.5" />
                          </button>
                          <Link
                            to="/admin/orders"
                            search={{ id: order.id }}
                            className="p-1 text-steel-500 hover:text-petrol-800 rounded hover:bg-steel-100 transition-colors"
                            title="Open Detail Console"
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

      {/* Floating Bulk Action Dock (When rows are selected) */}
      {selectedIds.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-ink-950 text-white px-5 py-3 rounded-lg shadow-2xl border border-gold-400/30 flex items-center gap-4">
          <div className="flex items-center gap-2 border-r border-steel-700 pr-4">
            <span className="w-2 h-2 rounded-full bg-gold-400 animate-pulse" />
            <span className="text-xs font-bold text-steel-200">
              {selectedIds.length} Selected
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleBulkStatus("confirmed")}
              className="px-2.5 py-1 text-xs font-semibold rounded bg-blue-700 hover:bg-blue-600 text-white transition-colors"
            >
              Confirm
            </button>
            <button
              type="button"
              onClick={() => handleBulkStatus("dispatched")}
              className="px-2.5 py-1 text-xs font-semibold rounded bg-purple-700 hover:bg-purple-600 text-white transition-colors"
            >
              Dispatch
            </button>
            <button
              type="button"
              onClick={() => handleBulkStatus("delivered")}
              className="px-2.5 py-1 text-xs font-semibold rounded bg-emerald-700 hover:bg-emerald-600 text-white transition-colors"
            >
              Delivered
            </button>
            <button
              type="button"
              onClick={() => {
                const selectedOrders = orders.filter((o) =>
                  selectedIds.includes(o.id)
                );
                handleExportCsv(selectedOrders);
              }}
              className="px-2.5 py-1 text-xs font-semibold rounded bg-steel-800 hover:bg-steel-700 text-steel-200 transition-colors"
            >
              Export Selected
            </button>
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="text-xs text-steel-400 hover:text-white px-2 py-1"
            >
              Deselect
            </button>
          </div>
        </div>
      )}

      {/* Official Packing Slip Modal */}
      <OrderPackingSlipModal
        order={slipOrder}
        isOpen={Boolean(slipOrder)}
        onClose={() => setSlipOrder(null)}
      />
    </div>
  );
}
