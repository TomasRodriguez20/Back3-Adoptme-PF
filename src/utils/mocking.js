import bcrypt from 'bcrypt';
import { faker } from '@faker-js/faker';
import mongoose from 'mongoose';

const SALT_ROUNDS = 10;

export async function generateUsers(count = 1) {
  const users = [];
  for (let i = 0; i < count; i++) {
    const first_name = faker.name.firstName();
    const last_name  = faker.name.lastName();
    const email      = faker.internet.email(first_name, last_name).toLowerCase();
    const password   = await bcrypt.hash('coder123', SALT_ROUNDS);
    const role       = faker.helpers.arrayElement(['user', 'admin']);
    const _id        = new mongoose.Types.ObjectId().toString();

    users.push({
      _id,
      first_name,
      last_name,
      email,
      password,
      role,
      pets: []
    });
  }
  return users;
}


export function generatePets(count = 1) {
  const pets = [];
  for (let i = 0; i < count; i++) {
    const name      = faker.animal.cat();
    const specie    = faker.animal.type();
    const birthDate = faker.date.past(10);
    const adopted   = false;
    const owner     = null;
    const image     = faker.image.urlLoremFlickr({ category: 'animals', width: 640, height: 480 });
    const _id       = new mongoose.Types.ObjectId().toString();

    pets.push({ _id, name, specie, birthDate, adopted, owner, image });
  }
  return pets;
}
