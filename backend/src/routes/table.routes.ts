import { Router } from 'express';
import { getAllTables, createTable, updateTable, deleteTable } from '../controllers/table.controller';
import { authenticateToken, authorizeRoles } from '../middleware/auth';

const router = Router();

// All table operations require authentication
router.use(authenticateToken as any);

// Customer or admin can list tables (e.g. for booking options or display)
router.get('/', getAllTables as any);

// Administrative operations
router.post('/', authorizeRoles('admin') as any, createTable as any);
router.put('/:id', authorizeRoles('admin') as any, updateTable as any);
router.delete('/:id', authorizeRoles('admin') as any, deleteTable as any);

export default router;
