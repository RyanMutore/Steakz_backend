# Steakz Backend — Required Changes

> Make these changes BEFORE building the frontend features.
> Each change is additive — no existing routes are removed or modified.

---

## 1. CORS — Fix for Frontend

**File:** `app.ts`

Change:
```typescript
app.use(cors());
```
To:
```typescript
app.use(cors({
  origin: 'http://localhost:5174',
  credentials: true,
}));
```

---

## 2. Menu Routes — Add DELETE, Add CHEF

**File:** `routes/menu.routes.ts`

Add these two lines:
```typescript
router.delete('/:id', protect, authorizeRoles('ADMIN', 'HQ_MANAGER', 'BRANCH_MANAGER', 'CHEF'), deleteMenuItem);
```

Also update the existing `POST` and `PATCH` lines to include `CHEF`:
```typescript
router.post('/', protect, authorizeRoles('ADMIN', 'HQ_MANAGER', 'BRANCH_MANAGER', 'CHEF'), createMenuItem);
router.patch('/:id', protect, authorizeRoles('ADMIN', 'HQ_MANAGER', 'BRANCH_MANAGER', 'CHEF'), updateMenuItem);
```

Add `deleteMenuItem` to the controller import at the top:
```typescript
import { listMenu, getMenuItem, createMenuItem, updateMenuItem, deleteMenuItem } from '../controllers/menu.controller.js';
```

**File:** `controllers/menu.controller.ts` — add this function:
```typescript
export const deleteMenuItem = async (req: Request, res: Response) => {
  const { id } = req.params;
  await prisma.menuItem.delete({ where: { id: Number(id) } });
  res.json({ error: false, message: 'Menu item deleted' });
};
```

---

## 3. Inventory Routes — Add DELETE, Add CHEF

**File:** `routes/inventory.routes.ts`

Add DELETE route and add `CHEF` to GET, POST, PATCH:
```typescript
router.get('/', protect, authorizeRoles('ADMIN', 'HQ_MANAGER', 'BRANCH_MANAGER', 'CHEF'), listInventory);
router.post('/', protect, authorizeRoles('ADMIN', 'HQ_MANAGER', 'BRANCH_MANAGER', 'CHEF'), createInventory);
router.patch('/:id', protect, authorizeRoles('ADMIN', 'HQ_MANAGER', 'BRANCH_MANAGER', 'CHEF'), updateInventory);
router.delete('/:id', protect, authorizeRoles('ADMIN', 'HQ_MANAGER', 'BRANCH_MANAGER', 'CHEF'), deleteInventory);
```

Add `deleteInventory` to the controller import:
```typescript
import { createInventory, listInventory, updateInventory, deleteInventory } from '../controllers/inventory.controller.js';
```

**File:** `controllers/inventory.controller.ts` — add this function:
```typescript
export const deleteInventory = async (req: Request, res: Response) => {
  const { id } = req.params;
  await prisma.inventory.delete({ where: { id: Number(id) } });
  res.json({ error: false, message: 'Inventory item deleted' });
};
```

---

## 4. Reservation Routes — Add PATCH and DELETE, Add WAITER

**File:** `routes/reservation.routes.ts`

Replace the entire file with:
```typescript
import { Router } from 'express';
import { createReservation, getReservations, updateReservation, cancelReservation } from '../controllers/reservation.controller.js';
import { authorizeRoles, protect } from '../middlewares/auth.middleware.js';

const router = Router();

router.post('/', protect, createReservation);
router.get('/', protect, authorizeRoles('ADMIN', 'HQ_MANAGER', 'BRANCH_MANAGER', 'WAITER', 'CUSTOMER'), getReservations);
router.patch('/:id', protect, authorizeRoles('ADMIN', 'HQ_MANAGER', 'BRANCH_MANAGER'), updateReservation);
router.delete('/:id', protect, authorizeRoles('ADMIN', 'HQ_MANAGER', 'BRANCH_MANAGER'), cancelReservation);

export default router;
```

**File:** `controllers/reservation.controller.ts` — add these two functions:
```typescript
export const updateReservation = async (req: Request, res: Response) => {
  const { id } = req.params;
  const data = req.body;
  const updated = await prisma.reservation.update({
    where: { id: Number(id) },
    data,
  });
  res.json({ error: false, data: updated });
};

export const cancelReservation = async (req: Request, res: Response) => {
  const { id } = req.params;
  await prisma.reservation.delete({ where: { id: Number(id) } });
  res.json({ error: false, message: 'Reservation cancelled' });
};
```

---

## 5. User Routes — Add Full Edit (not just role)

**File:** `routes/user.routes.ts`

Add this route (keep the existing `PATCH /:id/role` as well):
```typescript
router.patch('/:id', protect, authorizeRoles('ADMIN'), updateUser);
```

Add `updateUser` to the controller import:
```typescript
import { createUser, deleteUser, getUserById, listUsers, updateUserRole, updateUser } from '../controllers/user.controller.js';
```

**File:** `controllers/user.controller.ts` — add this function:
```typescript
export const updateUser = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { name, email, branchId } = req.body;
  const updated = await prisma.user.update({
    where: { id: Number(id) },
    data: { name, email, branchId: branchId ? Number(branchId) : undefined },
  });
  res.json({ error: false, data: updated });
};
```

---

## Summary of What's Already Working ✓

No changes needed for:
- `GET/POST /api/auth` — register, login, me all exist
- `GET/POST /api/branches` — all exist
- `GET/POST /api/orders` + status update — all exist
- `GET/POST /api/payrolls` — listPayrolls already exists
- `GET/POST /api/expenses` — all exist
- `GET /api/reports/branch/:branchId` and `/company` — all exist
- `DELETE /api/users/:id` — already exists
