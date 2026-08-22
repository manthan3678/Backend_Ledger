const userModel = require("../models/user.model");
const jwt = require("jsonwebtoken");
const sendEmail = require("../services/email.service");

/**
 * - user register controller
 * - POST /api/auth/register
 */
async function userRegisterController(req, res) {
  const { email, name, password } = req.body;

  const isExist = await userModel.findOne({ email: email });

  if (isExist) {
    return res.status(422).json({
      message: "User Already Exists With This Email",
    });
  }

  const user = await userModel.create({ email, name, password });
  const token = jwt.sign({ userId: user._id }, process.env.PrivateKey, {
    expiresIn: "3d",
  });

  res.cookie("jwt_token", token);
  res.status(201).json({
    user: {
      _id: user._id,
      email: user.email,
      name: user.name,
    },
    token,
  });

  await sendEmail.sendRegistrationEmail(user.email, user.name);
}
/**
 * - user login controller
 * - POST /api/auth/login
 */
async function userLoginController(req, res) {
  const { email, password } = req.body;

  const user = await userModel.findOne({ email }).select("+password");
  if (!user) {
    return res.status(401).json({
      message: "Email Is Invalid",
    });
  }
  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    return res.status(401).json({
      message: "Password Is Invalid",
    });
  }

  const token = jwt.sign({ userId: user._id }, process.env.PrivateKey, {
    expiresIn: "3d",
  });

  res.cookie("jwt_token", token);
  res.status(201).json({
    message: "Loged In Successfully",
    user: {
      _id: user._id,
      email: user.email,
      name: user.name,
    },
    token,
  });
}
module.exports = {
  userRegisterController,
  userLoginController,
};
