const rolModel = require('../models/rol.model');

const listar = () => rolModel.listar();

module.exports = { listar };
