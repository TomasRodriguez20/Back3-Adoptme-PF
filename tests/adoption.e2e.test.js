
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../src/app.js';
import userModel from '../src/dao/models/User.js';
import petModel from '../src/dao/models/Pet.js';
import adoptionModel from '../src/dao/models/Adoption.js';

describe('adoption.router.js functional tests', function () {
  this.timeout(20000);
  let mongo;

  before(async () => {
    process.env.NODE_ENV = 'test';
    mongo = await MongoMemoryServer.create();
    const uri = mongo.getUri();
    await mongoose.connect(uri);
  });

  after(async () => {
    await mongoose.disconnect();
    if (mongo) await mongo.stop();
  });

  beforeEach(async () => {
    await userModel.deleteMany({});
    await petModel.deleteMany({});
    await adoptionModel.deleteMany({});
  });

  it('GET /api/adoptions should return empty list initially', async () => {
    const res = await request(app).get('/api/adoptions').expect(200);
    res.body.should.be.an('object');
    res.body.status.should.equal('success');
    res.body.payload.should.be.an('array').that.has.length(0);
  });

  it('POST /api/adoptions/:uid/:pid should create an adoption (happy path)', async () => {
    const user = await userModel.create({ first_name: 'A', last_name: 'B', email: 'a@b.com', password: 'x', role: 'user', pets: [] });
    const pet = await petModel.create({ name: 'Firulais', specie: 'dog', adopted: false });
    const res = await request(app).post(`/api/adoptions/${user._id}/${pet._id}`).expect(200);
    res.body.status.should.equal('success');
    res.body.message.should.match(/Pet adopted/i);

    const updatedPet = await petModel.findById(pet._id);
    updatedPet.adopted.should.equal(true);
    String(updatedPet.owner).should.equal(String(user._id));

    const updatedUser = await userModel.findById(user._id);
    const hasPet = updatedUser.pets.some(p => String(p && (p._id || p)) === String(pet._id));
    hasPet.should.equal(true);
const adoptions = await adoptionModel.find({ owner: user._id, pet: pet._id });
    adoptions.length.should.equal(1);
  });

  it('POST /api/adoptions/:uid/:pid should 404 if user not found', async () => {
    const fakeUserId = new mongoose.Types.ObjectId();
    const pet = await petModel.create({ name: 'Mishi', specie: 'cat', adopted: false });
    const res = await request(app).post(`/api/adoptions/${fakeUserId}/${pet._id}`).expect(404);
    res.body.error.should.match(/User not found/i);
  });

  it('POST /api/adoptions/:uid/:pid should 404 if pet not found', async () => {
    const user = await userModel.create({ first_name: 'A', last_name: 'B', email: 'a@b.com', password: 'x', role: 'user', pets: [] });
    const fakePetId = new mongoose.Types.ObjectId();
    const res = await request(app).post(`/api/adoptions/${user._id}/${fakePetId}`).expect(404);
    res.body.error.should.match(/Pet not found/i);
  });

  it('POST /api/adoptions/:uid/:pid should 400 if pet already adopted', async () => {
    const user = await userModel.create({ first_name: 'A', last_name: 'B', email: 'a@b.com', password: 'x', role: 'user', pets: [] });
    const pet = await petModel.create({ name: 'Pipo', specie: 'bird', adopted: true, owner: user._id });
    const res = await request(app).post(`/api/adoptions/${user._id}/${pet._id}`).expect(400);
    res.body.error.should.match(/already adopted/i);
  });

  it('GET /api/adoptions/:aid should 404 for non-existing adoption', async () => {
    const aid = new mongoose.Types.ObjectId();
    const res = await request(app).get(`/api/adoptions/${aid}`).expect(404);
    res.body.error.should.match(/Adoption not found/i);
  });

  it('GET /api/adoptions should list existing adoptions', async () => {
    const user = await userModel.create({ first_name: 'A', last_name: 'B', email: 'a@b.com', password: 'x', role: 'user', pets: [] });
    const pet = await petModel.create({ name: 'Toby', specie: 'dog', adopted: false });
    // Create via API
    await request(app).post(`/api/adoptions/${user._id}/${pet._id}`).expect(200);
    const res = await request(app).get('/api/adoptions').expect(200);
    res.body.payload.should.be.an('array').that.has.length(1);
  });
});
