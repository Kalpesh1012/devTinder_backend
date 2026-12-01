const express = require("express");
const authRouter = express.Router();
const User = require("../models/user");
const bcrypt = require("bcrypt");
const { validatorSignUp } = require("../helper/validation");
const { userAuth } = require("../middleware/user");

authRouter.post("/signup", async (req, res) => {
  // console.log(req.body);
  const userObj = new User(req.body);

  try {
    validatorSignUp(req);

    const hashPassword = await bcrypt.hash(req.body.password, 10);
    userObj.password = hashPassword;
    await userObj.save();
    res.status(201).json({message:"User Create Successfully"});
  } catch (error) {
    if (error.code === 11000) {
      const field = Object.keys(error.keyValue)[0]; // "email"
      return res.status(409).json({
        message: `This ${field} is already registered. Please log in or use a different ${field}.`,
      });
    }

    // Mongoose schema validation errors
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ message: messages.join(", ") });
    }
    res
      .status(500)
      .json({ message: "Something went wrong. Please try again." });

    // res.status(404).send(error.message);
  }
});

authRouter.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email }).select("+password");
    console.log(user);
    if (!user) {
      res.status(400).json({ message: "Email is incorrect" });
    }
    const isPassWordCorrect = await user.validatePassword(password);
    if (!isPassWordCorrect) {
      res.status(400).json({ message: "Password is incorrect" });
    }
    const token = await user.generateAuthToken();
    res.cookie("token", token, {
      expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });
    res
      .status(200)
      .json({ message: "Login successful", token: token, data: user });
  } catch (error) {
    res.status(404).send(error.message);
  }
});

authRouter.post("/logout", async (req, res) => {
  try {
    res.clearCookie("token");
    res.send("Logout successful");
  } catch {
    res.status(404).send(error.message);
  }
});

module.exports = authRouter;
