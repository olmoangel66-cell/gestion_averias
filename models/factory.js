const mongoose = require("mongoose");

const factorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true
    }
  },
  {
    collection: "factories"
  }
);

module.exports = mongoose.model("Factory", factorySchema);
