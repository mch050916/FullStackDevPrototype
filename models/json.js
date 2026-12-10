// Shared toJSON: expose `id` instead of `_id`/`__v`, and drop any private fields.
const toJSON = (...hidden) => ({
  versionKey: false,
  transform(doc, ret) {
    ret.id = String(ret._id);
    delete ret._id;
    for (const field of hidden) delete ret[field];
    return ret;
  },
});

module.exports = { toJSON };
