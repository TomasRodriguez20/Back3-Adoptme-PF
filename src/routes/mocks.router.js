import { Router } from 'express';
import { generateUsers, generatePets } from '../utils/mocking.js';
import { usersService, petsService } from '../services/index.js';

const router = Router();

router.get('/mockingpets', (req, res) => {
  const count = parseInt(req.query.count) || 100;
  const pets  = generatePets(count);
  res.send({ status: 'success', payload: pets });
});

router.get('/mockingusers', async (req, res, next) => {
  try {
    const count = parseInt(req.query.count) || 50;
    const users = await generateUsers(count);
    res.send({ status: 'success', payload: users });
  } catch (err) {
    next(err);
  }
});

router.post('/generateData', async (req, res, next) => {
  try {
    const { users = 0, pets = 0 } = req.body;

    const mockUsers = await generateUsers(users);
    await Promise.all(mockUsers.map(u => usersService.create(u)));

    const mockPets = generatePets(pets);
    await Promise.all(mockPets.map(p => petsService.create(p)));

    res.send({
      status: 'success',
      message: `Insertados ${users} users y ${pets} pets`,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
