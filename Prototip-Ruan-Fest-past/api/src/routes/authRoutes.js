const { Router } = require("express");
const asyncHandler = require("../utils/asyncHandler");
const UsuarioRepository = require("../repositories/UsuarioRepository");
const AuthService = require("../services/AuthService");
const AuthController = require("../controllers/AuthController");
const { autenticar } = require("../middlewares/autenticacao");

const controller = new AuthController(new AuthService(new UsuarioRepository()));
const router = Router();

router.post("/register", asyncHandler(controller.registrar)); // público
router.post("/login", asyncHandler(controller.login)); // público
router.get("/me", autenticar, asyncHandler(controller.me)); // exige token

module.exports = router;
