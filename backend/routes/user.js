const express = require("express");
const { User, Blogs } = require("./db.js");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
// const authMiddleware = require("../middleware.js");
const zod = require("zod");
const { middleware } = require("../middleware/middleware.js");

const Userrouter = express.Router();

Userrouter.post("/login", async (req, res) => {
  const data = req.body;
  const hashedpass = await bcrypt.hash(data.password, 10);
  const exist = await User.findOne({
    username: data.username,
  });
  if (!exist) {
    return res.json({ message: "invalid credentials" });
  }
  const isPasswordCorrect = await bcrypt.compare(data.password, exist.password);
  if (!isPasswordCorrect) {
    return res.json({ message: "invalid credentials" });
  } else {
    const token = jwt.sign(
      {
        id : exist._id,
      },
      process.env.JWT_SECRET
    );

    return res.json({
      token: token,
    });
  }
});

Userrouter.post("/signup",  async (req, res) => {
  const data = req.body;

  const exist = await User.findOne({
    username: data.username,
  });
  if (!exist) {
    const hashedpass = await bcrypt.hash(data.password, 10);
    const newUser = await User.create({
      username: data.username,
      password: hashedpass,
    });
    const token = jwt.sign(
      {
        id: newUser._id,
      },
      process.env.JWT_SECRET
    );

    res.json({
      token: token,
    });
  } else {
    return res.json({ message: "user already exists" });
  }
});

Userrouter.post('/editRole', middleware , async (req,res)=>{
    const data = req.body;
    const id = req.id;
    const role = data.role;
    const user = await User.findById(id);
    if (!user) {
        return res.json({ message: "User not found" });
    }  
    if (role === "ADMIN" || role === "USER" || role === "MOD") {
        user.role = role;
        await user.save();
        return res.json({ message: "Role updated successfully" });
    } else {
        return res.json({ message: "Invalid role" });
    }
})

// Add user search endpoint for moderator assignment
Userrouter.get('/search', async (req, res) => {
    try {
        const { query } = req.query;
        
        if (!query || query.trim().length < 2) {
            return res.json({ users: [] });
        }

        const users = await User.find({
            username: { $regex: query, $options: 'i' }
        })
        .select('username role')
        .limit(10);

        return res.json({ users });
    } catch (error) {
        return res.status(500).json({ message: "Internal Server Error" });
    }
});

// Add endpoint to get user profile
Userrouter.get('/profile', middleware, async (req, res) => {
    try {
        const userId = req.id;
        const user = await User.findById(userId).select('-password');
        
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        
        return res.json({ user });
    } catch (error) {
        return res.status(500).json({ message: "Internal Server Error" });
    }
});

module.exports = Userrouter;
