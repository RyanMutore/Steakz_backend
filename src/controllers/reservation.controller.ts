import { Request, Response, NextFunction } from 'express';
import * as reservationService from '../services/reservation.service.js';
import prisma from '../prisma/client.js';

export async function createReservation(req: Request, res: Response, next: NextFunction) {
  try {
    const reservation = await reservationService.createReservation(req.user, req.body);
    res.status(201).json({ data: reservation });
  } catch (error) {
    next(error);
  }
}

export async function getReservations(req: Request, res: Response, next: NextFunction) {
  try {
    const reservations = await reservationService.listReservations(req.user);
    res.json({ data: reservations });
  } catch (error) {
    next(error);
  }
}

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
