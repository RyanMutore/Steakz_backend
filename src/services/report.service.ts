import prisma from '../prisma/client.js';

export async function getBranchReport(branchId: number, user: any) {
  const branch = await prisma.branch.findUnique({ where: { id: branchId } });
  if (!branch) {
    throw new Error('Branch not found');
  }
  if (user.role === 'BRANCH_MANAGER' && branchId !== user.branchId) {
    throw new Error('Forbidden');
  }

  const [orders, reservations, inventory, expenses, payrolls, employeeCount] = await Promise.all([
    prisma.order.findMany({ where: { branchId } }),
    prisma.reservation.findMany({ where: { branchId } }),
    prisma.inventory.findMany({ where: { branchId } }),
    prisma.expense.findMany({ where: { branchId } }),
    prisma.payroll.findMany({ where: { branchId } }),
    prisma.user.count({ where: { branchId } }),
  ]);

  const revenue = orders.reduce((total, order) => total + order.total, 0);
  const totalExpenses = expenses.reduce((total, expense) => total + expense.amount, 0);
  const totalPayroll = payrolls.reduce((total, payroll) => total + payroll.amount, 0);
  const profit = revenue - totalExpenses - totalPayroll;

  return {
    branch,
    // Flat top-level fields so the frontend can read them directly
    revenue,
    orders: orders.length,
    reservations: reservations.length,
    inventoryItems: inventory.length,
    employeeCount,
    expenses: totalExpenses,
    payroll: totalPayroll,
    profit,
    // Keep the legacy nested totals for any consumer that depends on it
    totals: {
      orders: orders.length,
      reservations: reservations.length,
      inventoryItems: inventory.length,
      employeeCount,
      revenue,
      totalExpenses,
      totalPayroll,
    },
    // Raw collections for drill-down
    orderList: orders,
    reservationList: reservations,
    inventory,
    expenseList: expenses,
    payrollList: payrolls,
  };
}

interface BranchPerformance {
  branchId: number;
  name: string;
  revenue: number;
  orders: number;
  expenses: number;
  payroll: number;
  profit: number;
  employeeCount: number;
  inventoryItems: number;
  reservations: number;
}

function ymd(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export async function getCompanyReport() {
  const [branches, orders, reservations, inventory, expenses, payrolls, employeeCount] = await Promise.all([
    prisma.branch.findMany({ orderBy: { name: 'asc' } }),
    prisma.order.findMany(),
    prisma.reservation.findMany(),
    prisma.inventory.findMany(),
    prisma.expense.findMany(),
    prisma.payroll.findMany(),
    prisma.user.count(),
  ]);

  // Per-branch performance
  const employeeCountsByBranch = new Map<number, number>();
  const employeeRows = await prisma.user.groupBy({
    by: ['branchId'],
    _count: { _all: true },
    where: { branchId: { not: null } },
  });
  for (const row of employeeRows) {
    if (row.branchId !== null) employeeCountsByBranch.set(row.branchId, row._count._all);
  }

  const branchPerf: BranchPerformance[] = branches.map((b) => {
    const branchOrders = orders.filter((o) => o.branchId === b.id);
    const branchExpenses = expenses.filter((e) => e.branchId === b.id);
    const branchPayrolls = payrolls.filter((p) => p.branchId === b.id);
    const branchInventory = inventory.filter((i) => i.branchId === b.id);
    const branchReservations = reservations.filter((r) => r.branchId === b.id);

    const revenue = branchOrders.reduce((t, o) => t + o.total, 0);
    const totalExpenses = branchExpenses.reduce((t, e) => t + e.amount, 0);
    const totalPayroll = branchPayrolls.reduce((t, p) => t + p.amount, 0);

    return {
      branchId: b.id,
      name: b.name,
      revenue,
      orders: branchOrders.length,
      expenses: totalExpenses,
      payroll: totalPayroll,
      profit: revenue - totalExpenses - totalPayroll,
      employeeCount: employeeCountsByBranch.get(b.id) ?? 0,
      inventoryItems: branchInventory.length,
      reservations: branchReservations.length,
    };
  });

  // 7-day revenue trend (today and the prior 6 days)
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const trend: { date: string; revenue: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const day = new Date(today);
    day.setDate(today.getDate() - i);
    const next = new Date(day);
    next.setDate(day.getDate() + 1);
    const dayRevenue = orders
      .filter((o) => o.createdAt >= day && o.createdAt < next)
      .reduce((t, o) => t + o.total, 0);
    trend.push({ date: ymd(day), revenue: dayRevenue });
  }

  const revenue = orders.reduce((total, order) => total + order.total, 0);
  const totalExpenses = expenses.reduce((total, expense) => total + expense.amount, 0);
  const totalPayroll = payrolls.reduce((total, payroll) => total + payroll.amount, 0);
  const profit = revenue - totalExpenses - totalPayroll;

  return {
    // Flat company-wide metrics for the dashboard cards
    revenue,
    orders: orders.length,
    expenses: totalExpenses,
    payroll: totalPayroll,
    profit,
    branchCount: branches.length,
    employeeCount,
    inventoryItems: inventory.length,
    reservations: reservations.length,
    // Per-branch breakdown
    branches: branchPerf,
    // Daily revenue trend (last 7 days)
    trend,
    // Legacy nested totals (kept for compatibility)
    totals: {
      branches: branches.length,
      orders: orders.length,
      reservations: reservations.length,
      inventoryItems: inventory.length,
      employeeCount,
      revenue,
      totalExpenses,
      totalPayroll,
    },
    // Raw lists for drill-down if needed
    orderList: orders,
    reservationList: reservations,
    inventory,
    expenseList: expenses,
    payrollList: payrolls,
  };
}
