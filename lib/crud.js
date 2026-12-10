// List/read/create/update/delete for a model whose documents belong to the signed-in user.
// Recipes and inventory both use it; every query is scoped by `owner`, so one user can't touch another's data.
const express = require('express');
const { HttpError, pick } = require('./http');

function ownedCrud(Model, { fields, sort, label }) {
  const router = express.Router();

  const findOwned = async (req) => {
    const doc = await Model.findOne({ _id: req.params.id, owner: req.user.id });
    if (!doc) throw new HttpError(404, `${label} not found`);
    return doc;
  };

  router.get('/', async (req, res) => {
    res.json(await Model.find({ owner: req.user.id }).sort(sort));
  });

  router.get('/:id', async (req, res) => {
    res.json(await findOwned(req));
  });

  router.post('/', async (req, res) => {
    const doc = await Model.create({ ...pick(req.body, fields), owner: req.user.id });
    res.status(201).json(doc);
  });

  // Load, assign, save: runs every schema validator, including ones that compare two fields.
  router.put('/:id', async (req, res) => {
    const doc = await findOwned(req);
    doc.set(pick(req.body, fields));
    res.json(await doc.save());
  });

  router.delete('/:id', async (req, res) => {
    await (await findOwned(req)).deleteOne();
    res.status(204).end();
  });

  return router;
}

module.exports = { ownedCrud };
