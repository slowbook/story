const express = require('express');
const UserRouter = require("./user.js");
const BlogRouter = require("./blog.js");
const { middleware } = require('../middleware/middleware.js');

const mainRouter = express.Router();

mainRouter.use('/user', UserRouter);
mainRouter.use('/blog', middleware ,BlogRouter);


module.exports = mainRouter;